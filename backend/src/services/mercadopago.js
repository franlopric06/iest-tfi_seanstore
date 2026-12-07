import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

// Único archivo que habla con Mercado Pago (RF14). El Access Token solo vive en
// el servidor (MP_ACCESS_TOKEN); el navegador usa la Public Key, que es pública.
// Se usa la API por HTTP, sin librerías extra.

const API = "https://api.mercadopago.com";

export const mercadoPagoConfigurado = () => Boolean(process.env.MP_ACCESS_TOKEN);

const pedirMP = async (ruta, { metodo = "GET", cuerpo, idempotencia } = {}) => {
  const headers = {
    Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };
  if (idempotencia) headers["X-Idempotency-Key"] = idempotencia;

  const respuesta = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    const error = new Error(datos.message || `Mercado Pago respondió ${respuesta.status}`);
    error.status = respuesta.status;
    error.datosMP = datos;
    throw error;
  }
  return datos;
};

const urlAvisos = () =>
  process.env.API_URL ? `${process.env.API_URL}/api/pagos/webhook` : undefined;

// Cobra con los datos que arma el Payment Brick (el token de la tarjeta, nunca
// el número). El monto sale del pedido guardado en la base, no del navegador.
export const crearPago = (pedido, formulario) =>
  pedirMP("/v1/payments", {
    metodo: "POST",
    idempotencia: randomUUID(),
    cuerpo: {
      transaction_amount: Number(pedido.total),
      token: formulario.token,
      description: `Pedido ${pedido.codigo} · Sean's Store`,
      installments: Number(formulario.installments) || 1,
      payment_method_id: formulario.payment_method_id,
      issuer_id: formulario.issuer_id || undefined,
      payer: {
        email: formulario.payer?.email || pedido.email,
        identification: formulario.payer?.identification,
      },
      external_reference: pedido.codigo,
      notification_url: urlAvisos(),
      statement_descriptor: "SEANSTORE",
    },
  });

export const obtenerPago = (id) => pedirMP(`/v1/payments/${encodeURIComponent(id)}`);

// Preferencia: la usa el Brick para mostrar el botón "Pagar con Mercado Pago"
// (dinero en cuenta). Ese camino sale de la página y vuelve a /pago/resultado.
export const crearPreferencia = (pedido, items) => {
  const sitio = process.env.FRONTEND_URL || "http://localhost:5173";
  const resultado = `${sitio}/pago/resultado?codigo=${encodeURIComponent(pedido.codigo)}`;
  return pedirMP("/checkout/preferences", {
    metodo: "POST",
    cuerpo: {
      items: [
        ...items.map((item) => ({
          title: item.nombre_producto,
          quantity: item.cantidad,
          unit_price: Number(item.precio_unitario),
          currency_id: "ARS",
        })),
        // El envío va como un ítem más para que el total coincida con el pedido.
        ...(Number(pedido.costo_envio) > 0
          ? [{ title: "Envío a domicilio", quantity: 1, unit_price: Number(pedido.costo_envio), currency_id: "ARS" }]
          : []),
      ],
      payer: { email: pedido.email },
      external_reference: pedido.codigo,
      notification_url: urlAvisos(),
      back_urls: { success: resultado, pending: resultado, failure: resultado },
      auto_return: "approved",
      statement_descriptor: "SEANSTORE",
    },
  });
};

// Revisa la firma del aviso (webhook) con MP_WEBHOOK_SECRET, como explica
// Mercado Pago: HMAC SHA-256 de "id:{data.id};request-id:{x-request-id};ts:{ts};".
export const firmaValida = ({ firma, idPedidoMP, idPago, secreto }) => {
  if (!firma || !secreto) return false;
  const partes = Object.fromEntries(
    String(firma)
      .split(",")
      .map((parte) => parte.trim().split("="))
      .filter((par) => par.length === 2),
  );
  if (!partes.ts || !partes.v1) return false;

  const id = /^[a-z0-9]+$/i.test(String(idPago ?? "")) ? String(idPago).toLowerCase() : idPago;
  let manifiesto = "";
  if (id) manifiesto += `id:${id};`;
  if (idPedidoMP) manifiesto += `request-id:${idPedidoMP};`;
  manifiesto += `ts:${partes.ts};`;

  const esperada = createHmac("sha256", secreto).update(manifiesto).digest("hex");
  const recibida = String(partes.v1);
  if (esperada.length !== recibida.length) return false;
  return timingSafeEqual(Buffer.from(esperada), Buffer.from(recibida));
};
