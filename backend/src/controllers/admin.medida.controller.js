import { validarPedidoMedida } from "../validaciones/pedidoMedida.js";
import { texto } from "../validaciones/comunes.js";
import {
  crearPedidoMedida,
  enlacePago,
  enviarEnlacePago,
  prepararEnlace,
} from "../services/pedidosMedida.js";
import { ErrorPedido, guardarSeguimiento, MEDIOS_MANUALES, registrarPagoManual } from "../services/pedidos.js";

// Acciones del panel sobre los pedidos (etapa 2): pedidos a medida con enlace
// de pago, pagos cobrados por fuera y número de seguimiento del correo.

const esId = (id) => /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));

const responder = (res, next, error) => {
  if (error instanceof ErrorPedido) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  next(error);
};

// POST /api/admin/pedidos/a-medida
export const crear = async (req, res, next) => {
  try {
    const { datos, error } = validarPedidoMedida(req.body);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    const resultado = await crearPedidoMedida(datos);
    const emailEnviado = datos.enviar_email ? await enviarEnlacePago(resultado) : false;
    res.status(201).json({
      id: resultado.pedido.id,
      codigo: resultado.pedido.codigo,
      total: resultado.pedido.total,
      enlace: enlacePago(resultado.pedido),
      email_enviado: emailEnviado,
    });
  } catch (error) {
    responder(res, next, error);
  }
};

// POST /api/admin/pedidos/:id/enlace: devuelve el enlace (y lo manda por email
// si se pide). Sirve también para pedidos de la tienda que quedaron sin pagar.
export const enlace = async (req, res, next) => {
  try {
    if (!esId(req.params.id)) {
      res.status(400).json({ error: "Pedido inválido." });
      return;
    }
    const resultado = await prepararEnlace(Number(req.params.id));
    const emailEnviado = req.body?.enviar_email ? await enviarEnlacePago(resultado) : false;
    res.json({ enlace: enlacePago(resultado.pedido), email_enviado: emailEnviado });
  } catch (error) {
    responder(res, next, error);
  }
};

// POST /api/admin/pedidos/:id/pago-manual { medio }
export const pagoManual = async (req, res, next) => {
  try {
    const medio = req.body?.medio;
    if (!esId(req.params.id) || !MEDIOS_MANUALES.includes(medio)) {
      res.status(400).json({ error: "Elegí cómo te pagó." });
      return;
    }
    const { pedido } = await registrarPagoManual(Number(req.params.id), medio);
    res.json({ id: pedido.id, estado: pedido.estado, medio_pago_manual: pedido.medio_pago_manual });
  } catch (error) {
    responder(res, next, error);
  }
};

// PATCH /api/admin/pedidos/:id/seguimiento { numero }
export const seguimiento = async (req, res, next) => {
  try {
    const numero = texto(req.body?.numero, { maximo: 60 });
    if (!esId(req.params.id) || numero === null) {
      res.status(400).json({ error: "Revisá el número de seguimiento." });
      return;
    }
    const pedido = await guardarSeguimiento(Number(req.params.id), numero || null);
    res.json({ id: pedido.id, numero_seguimiento: pedido.numero_seguimiento });
  } catch (error) {
    responder(res, next, error);
  }
};
