// Arma el HTML de cada email (06-DISENO-UI.md, "Emails automáticos"): logo
// arriba, fondo blanco, botón magenta y pie con WhatsApp. Todo dato que escribió
// el cliente pasa por escapar() para que no se pueda meter HTML en el email.

export const escapar = (valor) =>
  String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const pesos = (numero) =>
  `$ ${Number(numero).toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const sitio = () => process.env.FRONTEND_URL || "http://localhost:5173";

const enlaceSeguimiento = (pedido) =>
  `${sitio()}/seguimiento?codigo=${encodeURIComponent(pedido.codigo)}&email=${encodeURIComponent(pedido.email)}`;

const marco = (titulo, cuerpo) => `<!doctype html>
<html lang="es"><body style="margin:0;background:#FAF8F5;font-family:Arial,sans-serif;color:#2B1B4D">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:10px">
<tr><td style="background:#2B1B4D;padding:20px;border-radius:10px 10px 0 0;text-align:center">
<img src="${sitio()}/img/logo-seanstore-negativo.png" alt="Sean's Store" width="180" style="max-width:180px;height:auto">
</td></tr>
<tr><td style="padding:28px 24px">
<h1 style="font-size:22px;margin:0 0 16px">${titulo}</h1>
${cuerpo}
</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #ECEAF0;font-size:13px;color:#5A5566">
Sean's Store · Sublimación y productos personalizados · Tinogasta, Catamarca.<br>
¿Dudas? Respondé este email o escribinos por WhatsApp desde ${sitio()}.
</td></tr>
</table></td></tr></table></body></html>`;

const boton = (texto, url) =>
  `<p style="margin:24px 0"><a href="${url}" style="background:#E5007D;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">${texto}</a></p>`;

const tablaItems = (items) => {
  const filas = items
    .map((item) => {
      const variante = [item.talle && `Talle ${escapar(item.talle)}`, item.color && escapar(item.color)]
        .filter(Boolean)
        .join(" · ");
      return `<tr>
<td style="padding:8px 0;border-bottom:1px solid #ECEAF0">${item.cantidad} × ${escapar(item.nombre_producto)}${variante ? `<br><span style="color:#5A5566;font-size:13px">${variante}</span>` : ""}</td>
<td style="padding:8px 0;border-bottom:1px solid #ECEAF0;text-align:right">${pesos(item.precio_unitario * item.cantidad)}</td>
</tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">${filas}</table>`;
};

const textoEntrega = (pedido) =>
  pedido.tipo_entrega === "envio"
    ? `Envío a domicilio: ${escapar(pedido.direccion_envio)}. El costo del envío te lo confirmamos por WhatsApp.`
    : "Retiro en el local, en Tinogasta. Te avisamos cuando esté listo.";

export const emailConfirmacion = (pedido, items) => ({
  asunto: `¡Recibimos tu pedido ${pedido.codigo}!`,
  html: marco(
    `¡Gracias, ${escapar(pedido.nombre_cliente)}! Recibimos tu pedido ${escapar(pedido.codigo)}`,
    `${tablaItems(items)}
<p style="font-size:17px;text-align:right;margin:12px 0"><strong>Total: ${pesos(pedido.total)}</strong></p>
<p>${pedido.metodo_pago === "en_local" ? "Pagás cuando retirás el pedido en el local." : "El pago con Mercado Pago está confirmado."}</p>
<p>${textoEntrega(pedido)}</p>
${boton("Seguir mi pedido", enlaceSeguimiento(pedido))}`,
  ),
});

const MENSAJES_ESTADO = {
  en_produccion: ["Tu pedido está en producción", "Ya estamos sublimando tu pedido."],
  listo: ["¡Tu pedido está listo!", null],
  enviado: ["Tu pedido va en camino", "Tu pedido salió hacia tu domicilio."],
  entregado: ["¡Gracias por tu compra!", "Esperamos que lo disfrutes. ¡Gracias por elegirnos!"],
  cancelado: [
    "Tu pedido fue cancelado",
    "Tu pedido fue cancelado. Si tenés dudas o no lo pediste vos, escribinos por WhatsApp.",
  ],
};

export const tieneEmailDeEstado = (estado) => Object.hasOwn(MENSAJES_ESTADO, estado);

export const emailCambioEstado = (pedido, estado) => {
  const [asunto, texto] = MENSAJES_ESTADO[estado];
  const detalle =
    estado === "listo"
      ? pedido.tipo_entrega === "envio"
        ? "Tu pedido está terminado. En breve lo despachamos."
        : "Tu pedido está terminado. Ya podés pasar a retirarlo por el local."
      : texto;
  return {
    asunto: `${asunto} (${pedido.codigo})`,
    html: marco(asunto, `<p>${detalle}</p>${boton("Ver mi pedido", enlaceSeguimiento(pedido))}`),
  };
};

export const emailArrepentimiento = (tramite) => ({
  asunto: `Recibimos tu pedido de arrepentimiento ${tramite.codigo}`,
  html: marco(
    `Recibimos tu pedido de arrepentimiento ${escapar(tramite.codigo)}`,
    `<p>Hola, ${escapar(tramite.nombre)}. Registramos tu pedido de arrepentimiento para la compra
<strong>${escapar(tramite.pedido_codigo)}</strong>.</p>
<p>Guardá el código de trámite <strong>${escapar(tramite.codigo)}</strong>. Te vamos a escribir a este
email con los próximos pasos.</p>`,
  ),
});
