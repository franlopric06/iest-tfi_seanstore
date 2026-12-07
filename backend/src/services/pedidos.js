import { transaccion } from "../db/conexion.js";
import { codigoPedido } from "../utils/codigos.js";
import { emailCambioEstado, emailConfirmacion, tieneEmailDeEstado } from "./plantillasEmail.js";
import { enviarEmail } from "./email.js";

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
  SELECT id, slug, nombre, precio, stock, talles, colores, activo
  FROM productos
  WHERE slug = ANY($1::text[])
  FOR UPDATE
`;

const SQL_NUEVO_ID = "SELECT nextval(pg_get_serial_sequence('pedidos', 'id')) AS id";

const SQL_INSERTAR_PEDIDO = `
  INSERT INTO pedidos
    (id, codigo, nombre_cliente, email, telefono, tipo_entrega, direccion_envio,
     metodo_pago, subtotal, costo_envio, total, estado)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 0, $9, $10)
  RETURNING *
`;

const SQL_INSERTAR_ITEM = `
  INSERT INTO pedido_items
    (pedido_id, producto_id, nombre_producto, cantidad, talle, color, diseno_url, nota, precio_unitario)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
  RETURNING *
`;

const SQL_DESCONTAR_STOCK = `
  UPDATE productos p
  SET stock = GREATEST(p.stock - i.cantidad, 0), vendidos = p.vendidos + i.cantidad
  FROM (SELECT producto_id, SUM(cantidad)::int AS cantidad FROM pedido_items
        WHERE pedido_id = $1 GROUP BY producto_id) i
  WHERE p.id = i.producto_id
`;

const SQL_DEVOLVER_STOCK = `
  UPDATE productos p
  SET stock = p.stock + i.cantidad, vendidos = GREATEST(p.vendidos - i.cantidad, 0)
  FROM (SELECT producto_id, SUM(cantidad)::int AS cantidad FROM pedido_items
        WHERE pedido_id = $1 GROUP BY producto_id) i
  WHERE p.id = i.producto_id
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

// Arma los ítems con el precio de la base y revisa que todo se pueda vender.
const prepararItems = (items, productos) => {
  const porSlug = new Map(productos.map((producto) => [producto.slug, producto]));
  const cantidadPorProducto = new Map();

  const preparados = items.map((item) => {
    const producto = porSlug.get(item.slug);
    if (!producto || !producto.activo) {
      throw new ErrorPedido(409, "Uno de los productos de tu carrito ya no está disponible.");
    }
    if (producto.precio === null || Number(producto.precio) <= 0) {
      throw new ErrorPedido(409, `${producto.nombre} no tiene precio cargado. Consultalo por WhatsApp.`);
    }
    const total = (cantidadPorProducto.get(producto.id) ?? 0) + item.cantidad;
    cantidadPorProducto.set(producto.id, total);
    if (total > producto.stock) {
      throw new ErrorPedido(
        409,
        producto.stock > 0
          ? `No hay stock suficiente de ${producto.nombre}: quedan ${producto.stock}.`
          : `${producto.nombre} se quedó sin stock.`,
      );
    }
    return {
      ...item,
      producto_id: producto.id,
      nombre_producto: producto.nombre,
      talle: elegirOpcion(producto.talles, item.talle, producto.nombre, "talle"),
      color: elegirOpcion(producto.colores, item.color, producto.nombre, "color"),
      precio_unitario: producto.precio,
    };
  });

  return preparados;
};

export const crearPedido = (datos) =>
  transaccion(async (q) => {
    const slugs = [...new Set(datos.items.map((item) => item.slug))];
    const { rows: productos } = await q(SQL_PRODUCTOS, [slugs]);
    const items = prepararItems(datos.items, productos);

    const subtotal = items.reduce(
      (suma, item) => suma + aCentavos(item.precio_unitario) * item.cantidad,
      0,
    );

    const { rows: nuevo } = await q(SQL_NUEVO_ID);
    const id = Number(nuevo[0].id);
    // "Pagar al retirar" queda confirmado al toque (05-DATOS.md: estado pagado
    // también cuando eligió pagar en el local) y descuenta el stock.
    const estado = datos.metodo_pago === "en_local" ? "pagado" : "pendiente_pago";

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
      estado,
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
      ]);
      guardados.push(rows[0]);
    }

    if (estado === "pagado") await q(SQL_DESCONTAR_STOCK, [id]);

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
    if (!pedido || pedido.estado !== "pendiente_pago" || pedido.metodo_pago !== "mercadopago") {
      return null;
    }
    if (pago.status !== "approved") return null;
    if (aCentavos(pago.transaction_amount) !== aCentavos(pedido.total)) {
      console.error(`El monto pagado no coincide con el pedido ${codigo}: no se confirma.`);
      return null;
    }

    const { rows: actualizados } = await q(
      "UPDATE pedidos SET estado = 'pagado', mp_pago_id = $1 WHERE id = $2 RETURNING *",
      [String(pago.id), pedido.id],
    );
    await q(SQL_DESCONTAR_STOCK, [pedido.id]);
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
};

const DESCONTARON_STOCK = ["pagado", "en_produccion", "listo"];

export const cambiarEstado = async (id, nuevo) => {
  const resultado = await transaccion(async (q) => {
    const { rows } = await q("SELECT * FROM pedidos WHERE id = $1 FOR UPDATE", [id]);
    const pedido = rows[0];
    if (!pedido) throw new ErrorPedido(404, "No encontramos ese pedido.");
    if (!SIGUIENTES_ESTADOS[pedido.estado]?.includes(nuevo)) {
      throw new ErrorPedido(409, "El pedido no puede pasar a ese estado.");
    }
    if (nuevo === "enviado" && pedido.tipo_entrega !== "envio") {
      throw new ErrorPedido(409, "Este pedido es para retirar en el local, no se envía.");
    }

    if (nuevo === "pagado") await q(SQL_DESCONTAR_STOCK, [id]);
    if (nuevo === "cancelado" && DESCONTARON_STOCK.includes(pedido.estado)) {
      await q(SQL_DEVOLVER_STOCK, [id]);
    }

    const { rows: actualizados } = await q(
      `UPDATE pedidos SET estado = $1,
         entregado_en = CASE WHEN $1 = 'entregado' THEN NOW() ELSE entregado_en END
       WHERE id = $2 RETURNING *`,
      [nuevo, id],
    );
    const { rows: items } = await q(SQL_ITEMS, [id]);
    return { pedido: actualizados[0], items };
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
