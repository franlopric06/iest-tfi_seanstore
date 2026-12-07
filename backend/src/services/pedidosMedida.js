import { randomBytes } from "node:crypto";
import { transaccion } from "../db/conexion.js";
import { codigoPedido } from "../utils/codigos.js";
import { enviarEmail } from "./email.js";
import { emailLinkPago } from "./plantillasEmail.js";
import { ErrorPedido } from "./pedidos.js";

// Pedidos a medida (etapa 2): el negocio arma el pedido después de charlar con
// el cliente por WhatsApp y le manda un enlace para verlo y pagarlo en la
// página. Si el cliente paga en mano o por transferencia, el negocio registra
// el pago desde el panel (registrarPagoManual).

const aCentavos = (importe) => Math.round(Number(importe) * 100);
const aPesos = (centavos) => (centavos / 100).toFixed(2);

const sitio = () => process.env.FRONTEND_URL || "http://localhost:5173";

export const nuevoToken = () => randomBytes(24).toString("hex");

export const enlacePago = (pedido) =>
  `${sitio()}/pagar/${encodeURIComponent(pedido.codigo)}?t=${pedido.token_pago}`;

const SQL_ITEMS = "SELECT * FROM pedido_items WHERE pedido_id = $1 ORDER BY id";

export const crearPedidoMedida = (datos) =>
  transaccion(async (q) => {
    const ids = [...new Set(datos.items.map((item) => item.producto_id))];
    const { rows: productos } = await q("SELECT id, nombre FROM productos WHERE id = ANY($1::int[])", [ids]);
    const nombres = new Map(productos.map((producto) => [producto.id, producto.nombre]));
    for (const item of datos.items) {
      if (!nombres.has(item.producto_id)) throw new ErrorPedido(400, "Uno de los productos ya no existe.");
    }

    const subtotal = datos.items.reduce((suma, item) => suma + aCentavos(item.precio_unitario) * item.cantidad, 0);
    const envio = aCentavos(datos.costo_envio);
    const { rows: nuevo } = await q("SELECT nextval(pg_get_serial_sequence('pedidos', 'id')) AS id");
    const id = Number(nuevo[0].id);

    const { rows: pedidos } = await q(
      `INSERT INTO pedidos
         (id, codigo, nombre_cliente, email, telefono, tipo_entrega, direccion_envio, provincia,
          localidad, codigo_postal, metodo_pago, subtotal, costo_envio, total, estado, origen, token_pago)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'mercadopago', $11, $12, $13,
               'pendiente_pago', 'a_medida', $14)
       RETURNING *`,
      [
        id,
        codigoPedido(id),
        datos.nombre,
        datos.email,
        datos.telefono,
        datos.tipo_entrega,
        datos.direccion_envio,
        datos.provincia,
        datos.localidad,
        datos.codigo_postal,
        aPesos(subtotal),
        aPesos(envio),
        aPesos(subtotal + envio),
        nuevoToken(),
      ],
    );

    const items = [];
    for (const item of datos.items) {
      const { rows } = await q(
        `INSERT INTO pedido_items
           (pedido_id, producto_id, nombre_producto, cantidad, talle, color, diseno_url, nota, precio_unitario)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [id, item.producto_id, nombres.get(item.producto_id), item.cantidad, item.talle, item.color,
          item.diseno_url, item.nota, item.precio_unitario.toFixed(2)],
      );
      items.push(rows[0]);
    }
    return { pedido: pedidos[0], items };
  });

// Manda (o vuelve a mandar) el enlace de pago por email. Sirve para cualquier
// pedido que esté esperando el pago: si no tenía enlace, se le crea uno.
export const prepararEnlace = (id) =>
  transaccion(async (q) => {
    const { rows } = await q("SELECT * FROM pedidos WHERE id = $1 FOR UPDATE", [id]);
    const pedido = rows[0];
    if (!pedido) throw new ErrorPedido(404, "No encontramos ese pedido.");
    if (pedido.estado !== "pendiente_pago" || pedido.metodo_pago !== "mercadopago") {
      throw new ErrorPedido(409, "Este pedido no está esperando un pago online.");
    }
    if (pedido.token_pago) {
      const { rows: items } = await q(SQL_ITEMS, [id]);
      return { pedido, items };
    }
    const { rows: actualizados } = await q("UPDATE pedidos SET token_pago = $1 WHERE id = $2 RETURNING *", [
      nuevoToken(),
      id,
    ]);
    const { rows: items } = await q(SQL_ITEMS, [id]);
    return { pedido: actualizados[0], items };
  });

export const enviarEnlacePago = ({ pedido, items }) => {
  const { asunto, html } = emailLinkPago(pedido, items, enlacePago(pedido));
  return enviarEmail({ para: pedido.email, nombre: pedido.nombre_cliente, asunto, html });
};
