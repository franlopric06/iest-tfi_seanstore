import { transaccion } from "../db/conexion.js";
import { codigoPedido } from "../utils/codigos.js";
import { emailCambioEstado, emailConfirmacion, tieneEmailDeEstado } from "./plantillasEmail.js";
import { enviarEmail } from "./email.js";
import { claveVariante, descontarStock, devolverStock, leerVariantes } from "./stock.js";
import { calcularEnvio } from "./envios.js";
import { MOTIVO_VENCIDO } from "./vencidos.js";
import { vencerDescuentos } from "./descuentos.js";

// Reglas de negocio de los pedidos (RF11-RF17, RF36). Los controladores solo
// reciben el pedido HTTP y llaman a estas funciones.

export class ErrorPedido extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

// Los importes se suman en centavos (enteros) para no arrastrar errores de
// redondeo de los números con coma.
const aCentavos = (importe) => Math.round(Number(importe) * 100);
const aPesos = (centavos) => (centavos / 100).toFixed(2);

const SQL_PRODUCTOS = `
  SELECT id, slug, nombre, precio, precio_anterior, descuento, stock, talles, colores, activo, personalizable
  FROM productos
  WHERE slug = ANY($1::text[])
  FOR UPDATE
`;

const SQL_NUEVO_ID = "SELECT nextval(pg_get_serial_sequence('pedidos', 'id')) AS id";

const SQL_INSERTAR_PEDIDO = `
  INSERT INTO pedidos
    (id, codigo, nombre_cliente, email, telefono, tipo_entrega, direccion_envio,
     metodo_pago, subtotal, costo_envio, total, estado, usuario_id, provincia,
     localidad, codigo_postal, envio_a_coordinar)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
  RETURNING *
`;

const SQL_INSERTAR_ITEM = `
  INSERT INTO pedido_items
    (pedido_id, producto_id, nombre_producto, cantidad, talle, color, diseno_url, nota, precio_unitario,
     precio_lista, descuento)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
  RETURNING *
`;

const SQL_ITEMS = "SELECT * FROM pedido_items WHERE pedido_id = $1 ORDER BY id";

// Revisa talle y color contra lo que tiene cargado el producto. Si hay una
// sola opción, la completa sola.
const elegirOpcion = (opciones, elegida, nombreProducto, queEs) => {
  const lista = Array.isArray(opciones) ? opciones : [];
  if (lista.length === 0) return null;
  if (!elegida) {
    if (lista.length === 1) return lista[0];
    throw new ErrorPedido(400, `Elegí el ${queEs} de ${nombreProducto}.`);
  }
  if (!lista.includes(elegida)) {
    throw new ErrorPedido(400, `El ${queEs} elegido para ${nombreProducto} ya no está disponible.`);
  }
  return elegida;
};

// Arma los ítems con el precio de la base y revisa que todo se pueda vender:
// producto activo, con precio, talle y color válidos, diseño si es
// personalizable y stock suficiente de esa variante (color y talle).
const prepararItems = (items, productos, { variantes, conVariantes }) => {
  const porSlug = new Map(productos.map((producto) => [producto.slug, producto]));
  const pedidoPorStock = new Map();

  return items.map((item) => {
    const producto = porSlug.get(item.slug);
    if (!producto || !producto.activo) {
      throw new ErrorPedido(409, "Uno de los productos de tu carrito ya no está disponible.");
    }
    if (producto.precio === null || Number(producto.precio) <= 0) {
      throw new ErrorPedido(409, `${producto.nombre} no tiene precio cargado. Consultalo por WhatsApp.`);
    }
    if (producto.personalizable && !item.diseno_url) {
      throw new ErrorPedido(400, `Subí tu diseño para ${producto.nombre}.`);
    }

    const talle = elegirOpcion(producto.talles, item.talle, producto.nombre, "talle");
    const color = elegirOpcion(producto.colores, item.color, producto.nombre, "color");

    // Con variantes, el stock es el de ese color y talle; si no, el del producto.
    const usaVariantes = conVariantes.has(producto.id);
    const clave = usaVariantes ? claveVariante(producto.id, color, talle) : String(producto.id);
    const disponible = usaVariantes ? (variantes.get(clave) ?? 0) : producto.stock;
    const pedido = (pedidoPorStock.get(clave) ?? 0) + item.cantidad;
    pedidoPorStock.set(clave, pedido);
    if (pedido > disponible) {
      const detalle = [color, talle && `talle ${talle}`].filter(Boolean).join(", ");
      const cual = usaVariantes && detalle ? `${producto.nombre} (${detalle})` : producto.nombre;
      throw new ErrorPedido(409, disponible > 0 ? `No hay stock suficiente de ${cual}: quedan ${disponible}.` : `${cual} se quedó sin stock.`);
    }

    return {
      ...item,
      producto_id: producto.id,
      nombre_producto: producto.nombre,
      talle,
      color,
      // Los productos con diseño propio no llevan imagen del cliente.
      diseno_url: producto.personalizable ? item.diseno_url : null,
      precio_unitario: producto.precio,
      // Para saber después cuánto se descontó: el precio normal y el porcentaje
      // que tenía el producto al momento de la compra.
      precio_lista: Number(producto.descuento) > 0 && producto.precio_anterior ? producto.precio_anterior : null,
      descuento: Number(producto.descuento) > 0 && producto.precio_anterior ? Number(producto.descuento) : 0,
    };
  });
};

export const crearPedido = (datos) =>
  transaccion(async (q) => {
    // Nunca se cobra un descuento que ya venció.
    await vencerDescuentos(q);
    const slugs = [...new Set(datos.items.map((item) => item.slug))];
    const { rows: productos } = await q(SQL_PRODUCTOS, [slugs]);
    const stock = await leerVariantes(q, productos.map((producto) => producto.id));
    const items = prepararItems(datos.items, productos, stock);

    const subtotal = items.reduce(
      (suma, item) => suma + aCentavos(item.precio_unitario) * item.cantidad,
      0,
    );

    // Envío: el costo sale de la tabla de zonas que carga el negocio.
    let envio = { provincia: null, costo: 0, aCoordinar: false };
    if (datos.tipo_entrega === "envio") {
      envio = await calcularEnvio(q, { provincia: datos.provincia, codigoPostal: datos.codigo_postal });
      if (!envio) throw new ErrorPedido(400, "No hacemos envíos a esa zona. Escribinos por WhatsApp.");
    }
    const costoEnvio = aCentavos(envio.costo);

    const { rows: nuevo } = await q(SQL_NUEVO_ID);
    const id = Number(nuevo[0].id);
    // Todo pedido nace pendiente de pago, también el de "pagar al retirar": no
    // suma en el Balance ni descuenta stock hasta que el negocio registra el
    // pago en el panel (o Mercado Pago lo aprueba).
    const estado = "pendiente_pago";

    const { rows: pedidos } = await q(SQL_INSERTAR_PEDIDO, [
      id,
      codigoPedido(id),
      datos.nombre,
      datos.email,
      datos.telefono,
      datos.tipo_entrega,
      datos.direccion_envio,
      datos.metodo_pago,
      aPesos(subtotal),
      aPesos(costoEnvio),
      aPesos(subtotal + costoEnvio),
      estado,
      datos.usuario_id ?? null,
      envio.provincia,
      datos.localidad ?? null,
      datos.codigo_postal ?? null,
      envio.aCoordinar,
    ]);

    const guardados = [];
    for (const item of items) {
      const { rows } = await q(SQL_INSERTAR_ITEM, [
        id,
        item.producto_id,
        item.nombre_producto,
        item.cantidad,
        item.talle,
        item.color,
        item.diseno_url,
        item.nota,
        item.precio_unitario,
        item.precio_lista,
        item.descuento,
      ]);
      guardados.push(rows[0]);
    }

    return { pedido: pedidos[0], items: guardados };
  });

export const enviarConfirmacion = (pedido, items) => {
  const { asunto, html } = emailConfirmacion(pedido, items);
  return enviarEmail({ para: pedido.email, nombre: pedido.nombre_cliente, asunto, html });
};

// Marca el pedido como pagado SOLO si Mercado Pago dice que el pago está
// aprobado y el monto coincide con el total guardado (10-SEGURIDAD.md). Si el
// mismo aviso llega dos veces, la segunda no hace nada: el pedido ya no está
// pendiente, así que el stock no se descuenta dos veces.
export const confirmarPago = async (codigo, pago) => {
  const resultado = await transaccion(async (q) => {
    const { rows } = await q("SELECT * FROM pedidos WHERE codigo = $1 FOR UPDATE", [codigo]);
    const pedido = rows[0];
    // Un pedido que se canceló solo por vencido y después se pagó igual
    // (el pago llegó tarde) se reabre: el cliente ya pagó.
    const vencido = pedido?.estado === "cancelado" && pedido.motivo_cancelacion === MOTIVO_VENCIDO;
    if (!pedido || (pedido.estado !== "pendiente_pago" && !vencido) || pedido.metodo_pago !== "mercadopago") {
      return null;
    }
    if (pago.status !== "approved") return null;
    if (aCentavos(pago.transaction_amount) !== aCentavos(pedido.total)) {
      console.error(`El monto pagado no coincide con el pedido ${codigo}: no se confirma.`);
      return null;
    }

    const { rows: actualizados } = await q(
      "UPDATE pedidos SET estado = 'pagado', mp_pago_id = $1, pagado_en = NOW() WHERE id = $2 RETURNING *",
      [String(pago.id), pedido.id],
    );
    await descontarStock(q, pedido.id);
    const { rows: items } = await q(SQL_ITEMS, [pedido.id]);
    return { pedido: actualizados[0], items };
  });

  if (resultado) await enviarConfirmacion(resultado.pedido, resultado.items);
  return resultado;
};

// Estados a los que se puede pasar desde cada uno (panel, RF36).
export const SIGUIENTES_ESTADOS = {
  pendiente_pago: ["pagado", "cancelado"],
  pagado: ["en_produccion", "listo", "cancelado"],
  en_produccion: ["listo", "cancelado"],
  listo: ["enviado", "entregado", "cancelado"],
  enviado: ["entregado"],
  entregado: [],
  cancelado: [],
  // Solo se llega aceptando un arrepentimiento (ver devoluciones.js).
  devuelto: [],
};

// Pagar al retirar: primero se produce y se avisa que está listo; el pago se
// registra cuando el cliente pasa (registrarPagoManual, desde "listo") y
// recién ahí se descuenta el stock. Después solo queda entregarlo.
export const SIGUIENTES_EN_LOCAL = {
  ...SIGUIENTES_ESTADOS,
  pendiente_pago: ["en_produccion", "listo", "cancelado"],
  en_produccion: ["listo", "cancelado"],
  listo: ["cancelado"],
  pagado: ["entregado", "cancelado"],
};

export const siguientesEstados = (pedido) =>
  (pedido.metodo_pago === "en_local" ? SIGUIENTES_EN_LOCAL : SIGUIENTES_ESTADOS)[pedido.estado] ?? [];

// Si al cancelar hay que devolver stock: en pagar al retirar solo se
// descontó una vez registrado el pago.
const descontoStock = (pedido) =>
  pedido.metodo_pago === "en_local" ? pedido.estado === "pagado" : DESCONTARON_STOCK.includes(pedido.estado);

// Para cancelar hace falta un motivo (lo ve el cliente en el email).
export const validarMotivo = (motivo) => {
  const texto = typeof motivo === "string" ? motivo.trim() : "";
  if (texto.length < 3 || texto.length > 300) {
    throw new ErrorPedido(400, "Contanos el motivo de la cancelación (entre 3 y 300 letras).");
  }
  return texto;
};

const DESCONTARON_STOCK = ["pagado", "en_produccion", "listo"];

export const cambiarEstado = async (id, nuevo, { motivo } = {}) => {
  const motivoCancelacion = nuevo === "cancelado" ? validarMotivo(motivo) : null;
  const resultado = await transaccion(async (q) => {
    const { rows } = await q("SELECT * FROM pedidos WHERE id = $1 FOR UPDATE", [id]);
    const pedido = rows[0];
    if (!pedido) throw new ErrorPedido(404, "No encontramos ese pedido.");
    if (!siguientesEstados(pedido).includes(nuevo)) {
      throw new ErrorPedido(409, "El pedido no puede pasar a ese estado.");
    }
    if (nuevo === "enviado" && pedido.tipo_entrega !== "envio") {
      throw new ErrorPedido(409, "Este pedido es para retirar en el local, no se envía.");
    }

    if (nuevo === "pagado") await descontarStock(q, id);
    if (nuevo === "cancelado" && descontoStock(pedido)) {
      await devolverStock(q, id);
    }

    const { rows: actualizados } = await q(
      `UPDATE pedidos SET estado = $1,
         entregado_en = CASE WHEN $3 THEN NOW() ELSE entregado_en END,
         pagado_en = CASE WHEN $4 THEN NOW() ELSE pagado_en END,
         motivo_cancelacion = COALESCE($5, motivo_cancelacion)
       WHERE id = $2 RETURNING *`,
      [nuevo, id, nuevo === "entregado", nuevo === "pagado", motivoCancelacion],
    );
    const { rows: items } = await q(SQL_ITEMS, [id]);
    return { pedido: { ...actualizados[0], motivo_cancelacion: motivoCancelacion ?? actualizados[0].motivo_cancelacion }, items };
  });

  const { pedido, items } = resultado;
  if (nuevo === "pagado") {
    await enviarConfirmacion(pedido, items);
  } else if (tieneEmailDeEstado(nuevo)) {
    const { asunto, html } = emailCambioEstado(pedido, nuevo);
    await enviarEmail({ para: pedido.email, nombre: pedido.nombre_cliente, asunto, html });
  }
  return resultado;
};

// Pago cobrado fuera de la página (efectivo, transferencia o un link de
// Mercado Pago aparte): el negocio lo registra desde el panel. El pedido pasa a
// "pagado", descuenta el stock y le llega la confirmación al cliente. Pagar al
// retirar se registra cuando está "listo" y sigue siendo de pago en el local.
export const MEDIOS_MANUALES = ["efectivo", "transferencia", "mercadopago", "otro"];

export const registrarPagoManual = async (id, medio) => {
  const resultado = await transaccion(async (q) => {
    const { rows } = await q("SELECT * FROM pedidos WHERE id = $1 FOR UPDATE", [id]);
    const pedido = rows[0];
    if (!pedido) throw new ErrorPedido(404, "No encontramos ese pedido.");
    const enLocal = pedido.metodo_pago === "en_local";
    if (enLocal && pedido.estado !== "listo") {
      throw new ErrorPedido(409, "El pago en el local se registra cuando el pedido está listo para retirar.");
    }
    if (!enLocal && pedido.estado !== "pendiente_pago") {
      throw new ErrorPedido(409, "Este pedido ya no está pendiente de pago.");
    }
    const { rows: actualizados } = await q(
      `UPDATE pedidos SET estado = 'pagado', metodo_pago = $3, medio_pago_manual = $1,
         pagado_en = NOW()
       WHERE id = $2 RETURNING *`,
      [medio, id, enLocal ? "en_local" : "manual"],
    );
    await descontarStock(q, id);
    const { rows: items } = await q(SQL_ITEMS, [id]);
    return { pedido: actualizados[0], items };
  });
  await enviarConfirmacion(resultado.pedido, resultado.items);
  return resultado;
};

// Número de seguimiento del correo: se carga al despachar y se ve en
// "Seguí tu pedido" y en el email de "enviado".
export const guardarSeguimiento = async (id, numero) => {
  const { rows } = await transaccion((q) =>
    q("UPDATE pedidos SET numero_seguimiento = $1 WHERE id = $2 AND tipo_entrega = 'envio' RETURNING *", [
      numero,
      id,
    ]),
  );
  if (rows.length === 0) throw new ErrorPedido(404, "No encontramos un pedido con envío con ese número.");
  return rows[0];
};
