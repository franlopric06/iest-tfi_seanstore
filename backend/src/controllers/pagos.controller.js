import { consulta } from "../db/conexion.js";
import { email as validarEmail } from "../validaciones/comunes.js";
import { esCodigoPedido } from "../utils/codigos.js";
import { confirmarPago } from "../services/pedidos.js";
import { crearPago, firmaValida, obtenerPago } from "../services/mercadopago.js";

// Mensajes para el cliente según la respuesta de Mercado Pago.
const MENSAJES = {
  approved: "¡Listo! Tu pago fue aprobado.",
  in_process: "Tu pago se está revisando. Te avisamos por email cuando se apruebe.",
  pending: "Tu pago quedó pendiente. Te avisamos por email cuando se acredite.",
  rejected: "El pago fue rechazado. Probá con otra tarjeta u otro medio de pago.",
};

// POST /api/pagos/procesar (RF14): recibe el formulario del Payment Brick
// (token de la tarjeta, cuotas, medio) y cobra el total guardado en la base.
export const procesar = async (req, res, next) => {
  try {
    const codigo = String(req.body?.codigo ?? "").trim().toUpperCase();
    const correo = validarEmail(req.body?.email);
    const formulario = req.body?.formulario;
    if (!esCodigoPedido(codigo) || !correo || !formulario?.token || !formulario?.payment_method_id) {
      res.status(400).json({ error: "Faltan datos del pago." });
      return;
    }

    const { rows } = await consulta(
      "SELECT codigo, email, total, estado, metodo_pago FROM pedidos WHERE codigo = $1 AND email = $2",
      [codigo, correo],
    );
    const pedido = rows[0];
    if (!pedido || pedido.metodo_pago !== "mercadopago") {
      res.status(404).json({ error: "No encontramos el pedido para pagar." });
      return;
    }
    if (pedido.estado !== "pendiente_pago") {
      res.status(409).json({ error: "Este pedido ya no está pendiente de pago." });
      return;
    }

    const pago = await crearPago(pedido, formulario);
    if (pago.status === "approved") await confirmarPago(pedido.codigo, pago);

    res.json({
      codigo: pedido.codigo,
      estado: pago.status,
      mensaje: MENSAJES[pago.status] ?? MENSAJES.pending,
    });
  } catch (error) {
    if (error.datosMP) {
      console.error("Mercado Pago rechazó el cobro:", error.message);
      res.status(402).json({ error: "No pudimos procesar el pago. Revisá los datos e intentá de nuevo." });
      return;
    }
    next(error);
  }
};

// POST /api/pagos/webhook: aviso de Mercado Pago. Nunca se confía en lo que
// dice el aviso: se consulta el pago a Mercado Pago y, si está aprobado y el
// monto coincide, se confirma el pedido (RNF06: ningún pago se pierde aunque el
// cliente cierre la página).
export const webhook = async (req, res, next) => {
  try {
    const tipo = req.query.type || req.query.topic || req.body?.type;
    const idPago = req.query["data.id"] || req.body?.data?.id;
    if (tipo !== "payment" || !idPago) {
      res.sendStatus(200);
      return;
    }

    const secreto = process.env.MP_WEBHOOK_SECRET;
    if (
      secreto &&
      !firmaValida({
        firma: req.get("x-signature"),
        idPedidoMP: req.get("x-request-id"),
        idPago,
        secreto,
      })
    ) {
      res.sendStatus(401);
      return;
    }

    const pago = await obtenerPago(idPago);
    if (pago.status === "approved" && pago.external_reference) {
      await confirmarPago(String(pago.external_reference), pago);
    }
    res.sendStatus(200);
  } catch (error) {
    next(error);
  }
};
