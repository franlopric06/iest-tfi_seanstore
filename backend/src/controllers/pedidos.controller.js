import { consulta } from "../db/conexion.js";
import { validarPedido } from "../validaciones/pedido.js";
import { email as validarEmail } from "../validaciones/comunes.js";
import { esCodigoPedido } from "../utils/codigos.js";
import { crearPedido, enviarConfirmacion, ErrorPedido } from "../services/pedidos.js";
import { crearPreferencia, mercadoPagoConfigurado } from "../services/mercadopago.js";

const responderError = (res, next, error) => {
  if (error instanceof ErrorPedido) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  next(error);
};

// POST /api/pedidos (RF12, RF13, RF16): valida, revisa stock, calcula el total
// con los precios de la base y guarda el pedido.
export const crear = async (req, res, next) => {
  try {
    const { datos, error } = validarPedido(req.body);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    if (datos.metodo_pago === "mercadopago" && !mercadoPagoConfigurado()) {
      res.status(503).json({ error: "El pago online no está disponible ahora. Elegí pagar en el local." });
      return;
    }

    // Con la sesión de cliente iniciada, el pedido queda en "Mis pedidos".
    const { pedido, items } = await crearPedido({ ...datos, usuario_id: req.cliente?.id ?? null });

    let preferenciaId = null;
    if (pedido.metodo_pago === "mercadopago") {
      // Si la preferencia falla, igual se puede pagar con tarjeta dentro de la página.
      preferenciaId = await crearPreferencia(pedido, items)
        .then((preferencia) => preferencia.id)
        .catch((errorMP) => {
          console.error(`No se pudo crear la preferencia de ${pedido.codigo}:`, errorMP.message);
          return null;
        });
    } else {
      await enviarConfirmacion(pedido, items);
    }

    res.status(201).json({
      codigo: pedido.codigo,
      email: pedido.email,
      estado: pedido.estado,
      metodo_pago: pedido.metodo_pago,
      subtotal: pedido.subtotal,
      costo_envio: pedido.costo_envio,
      envio_a_coordinar: pedido.envio_a_coordinar,
      total: pedido.total,
      preferencia_id: preferenciaId,
    });
  } catch (error) {
    responderError(res, next, error);
  }
};

const SQL_SEGUIMIENTO = `
  SELECT p.codigo, p.estado, p.tipo_entrega, p.metodo_pago, p.total, p.creado_en,
         p.costo_envio, p.envio_a_coordinar, p.numero_seguimiento,
    (SELECT json_agg(json_build_object(
        'nombre', i.nombre_producto, 'cantidad', i.cantidad, 'talle', i.talle,
        'color', i.color, 'precio_unitario', i.precio_unitario) ORDER BY i.id)
     FROM pedido_items i WHERE i.pedido_id = p.id) AS items
  FROM pedidos p
  WHERE p.codigo = $1 AND p.email = $2
`;

// GET /api/pedidos/seguimiento?codigo=&email= (RF18). Pide los dos datos para
// que nadie pueda ver pedidos ajenos probando códigos.
export const seguimiento = async (req, res, next) => {
  try {
    const codigo = String(req.query.codigo ?? "").trim().toUpperCase();
    const correo = validarEmail(req.query.email);
    if (!esCodigoPedido(codigo) || !correo) {
      res.status(400).json({ error: "Escribí el código del pedido y tu email." });
      return;
    }
    const { rows } = await consulta(SQL_SEGUIMIENTO, [codigo, correo]);
    if (rows.length === 0) {
      res.status(404).json({ error: "No encontramos un pedido con esos datos." });
      return;
    }
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};
