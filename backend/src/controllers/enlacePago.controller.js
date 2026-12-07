import { timingSafeEqual } from "node:crypto";
import { consulta } from "../db/conexion.js";
import { esCodigoPedido } from "../utils/codigos.js";
import { crearPreferencia, mercadoPagoConfigurado } from "../services/mercadopago.js";

// GET /api/pedidos/pagar/:codigo?t=token (etapa 2): la página a la que llega el
// cliente desde el enlace de pago. Sin el token correcto no se ve nada, así
// nadie puede mirar pedidos ajenos probando códigos.

const SQL = `
  SELECT p.*,
    (SELECT COALESCE(json_agg(json_build_object(
        'nombre', i.nombre_producto, 'cantidad', i.cantidad, 'talle', i.talle, 'color', i.color,
        'nota', i.nota, 'precio_unitario', i.precio_unitario, 'diseno_url', i.diseno_url,
        'foto', (SELECT f.url FROM producto_fotos f WHERE f.producto_id = i.producto_id ORDER BY f.orden LIMIT 1)
      ) ORDER BY i.id), '[]'::json)
     FROM pedido_items i WHERE i.pedido_id = p.id) AS items
  FROM pedidos p WHERE p.codigo = $1
`;

const mismoToken = (guardado, recibido) => {
  if (typeof guardado !== "string" || typeof recibido !== "string") return false;
  if (guardado.length !== recibido.length) return false;
  return timingSafeEqual(Buffer.from(guardado), Buffer.from(recibido));
};

export const verPedidoParaPagar = async (req, res, next) => {
  try {
    const codigo = String(req.params.codigo ?? "").toUpperCase();
    const token = typeof req.query.t === "string" ? req.query.t : "";
    if (!esCodigoPedido(codigo) || !/^[a-f0-9]{48}$/.test(token)) {
      res.status(404).json({ error: "El enlace no es válido." });
      return;
    }
    const { rows } = await consulta(SQL, [codigo]);
    const pedido = rows[0];
    if (!pedido || !mismoToken(pedido.token_pago, token)) {
      res.status(404).json({ error: "El enlace no es válido." });
      return;
    }

    const pendiente = pedido.estado === "pendiente_pago" && pedido.metodo_pago === "mercadopago";
    let preferenciaId = null;
    if (pendiente && mercadoPagoConfigurado()) {
      const items = pedido.items.map((item) => ({ ...item, nombre_producto: item.nombre }));
      preferenciaId = await crearPreferencia(pedido, items)
        .then((preferencia) => preferencia.id)
        .catch(() => null);
    }

    res.json({
      codigo: pedido.codigo,
      email: pedido.email,
      nombre_cliente: pedido.nombre_cliente,
      estado: pedido.estado,
      pendiente,
      tipo_entrega: pedido.tipo_entrega,
      direccion_envio: pedido.direccion_envio,
      localidad: pedido.localidad,
      provincia: pedido.provincia,
      subtotal: pedido.subtotal,
      costo_envio: pedido.costo_envio,
      envio_a_coordinar: pedido.envio_a_coordinar,
      total: pedido.total,
      items: pedido.items,
      preferencia_id: preferenciaId,
    });
  } catch (error) {
    next(error);
  }
};
