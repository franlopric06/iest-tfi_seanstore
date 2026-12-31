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
      const rebaja =
        Number(item.descuento) > 0 && item.precio_lista
          ? `<br><span style="color:#2E7D32;font-size:13px">${pesos(item.precio_unitario)} c/u (antes ${pesos(item.precio_lista)}, -${Number(item.descuento)}%)</span>`
          : "";
      return `<tr>
<td style="padding:8px 0;border-bottom:1px solid #ECEAF0">${item.cantidad} × ${escapar(item.nombre_producto)}${variante ? `<br><span style="color:#5A5566;font-size:13px">${variante}</span>` : ""}${rebaja}</td>
<td style="padding:8px 0;border-bottom:1px solid #ECEAF0;text-align:right">${pesos(item.precio_unitario * item.cantidad)}</td>
</tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">${filas}</table>`;
};

// Dirección completa del envío (calle, localidad, provincia y código postal).
export const direccionCompleta = (pedido) =>
  [pedido.direccion_envio, pedido.localidad, pedido.provincia, pedido.codigo_postal && `CP ${pedido.codigo_postal}`]
    .filter(Boolean)
    .join(", ");

const textoEntrega = (pedido) => {
  if (pedido.tipo_entrega !== "envio") return "Retiro en el local, en Tinogasta. Te avisamos cuando esté listo.";
  const costo = pedido.envio_a_coordinar
    ? "El costo del envío te lo confirmamos por WhatsApp."
    : `Envío: ${pesos(pedido.costo_envio)}.`;
  return `Envío a domicilio: ${escapar(direccionCompleta(pedido))}. ${costo}`;
};

const PAGOS = {
  en_local: "Pagás cuando retirás el pedido en el local.",
  mercadopago: "El pago con Mercado Pago está confirmado.",
  manual: "Registramos tu pago.",
};

export const emailConfirmacion = (pedido, items) => ({
  asunto: `¡Recibimos tu pedido ${pedido.codigo}!`,
  html: marco(
    `¡Gracias, ${escapar(pedido.nombre_cliente)}! Recibimos tu pedido ${escapar(pedido.codigo)}`,
    `${tablaItems(items)}
<p style="font-size:17px;text-align:right;margin:12px 0"><strong>Total: ${pesos(pedido.total)}</strong></p>
<p>${PAGOS[pedido.metodo_pago] ?? PAGOS.mercadopago}</p>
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
  devuelto: [
    "Registramos la devolución de tu pedido",
    "Aceptamos tu pedido de arrepentimiento y registramos la devolución. Te vamos a escribir para coordinar el reintegro del dinero.",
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
  // Con el número de seguimiento del correo, el cliente sigue el paquete.
  const motivo =
    (estado === "cancelado" || estado === "devuelto") && pedido.motivo_cancelacion
      ? `<p>Motivo: <strong>${escapar(pedido.motivo_cancelacion)}</strong></p>`
      : "";
  const seguimiento =
    estado === "enviado" && pedido.numero_seguimiento
      ? `<p>Número de seguimiento del correo: <strong>${escapar(pedido.numero_seguimiento)}</strong></p>`
      : "";
  return {
    asunto: `${asunto} (${pedido.codigo})`,
    html: marco(asunto, `<p>${detalle}</p>${motivo}${seguimiento}${boton("Ver mi pedido", enlaceSeguimiento(pedido))}`),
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

// Cuentas de clientes (etapa 2, RF20-RF22).
export const emailBienvenida = (usuario) => ({
  asunto: "¡Bienvenido/a a Sean's Store!",
  html: marco(
    `¡Hola, ${escapar(usuario.nombre)}!`,
    `<p>Tu cuenta ya está creada. Desde <strong>Mi cuenta</strong> ves todos tus pedidos y, cuando
recibas tus productos, podés dejar tu opinión.</p>
${boton("Ir a la tienda", `${sitio()}/catalogo`)}`,
  ),
});

export const emailRecuperar = (usuario, enlace) => ({
  asunto: "Cambiá tu contraseña de Sean's Store",
  html: marco(
    "Cambiá tu contraseña",
    `<p>Hola, ${escapar(usuario.nombre)}. Pediste cambiar la contraseña de tu cuenta.</p>
${boton("Elegir una contraseña nueva", enlace)}
<p style="font-size:13px;color:#5A5566">El enlace sirve una sola vez y vence en 1 hora. Si no lo pediste vos, ignorá este email: tu contraseña sigue igual.</p>`,
  ),
});

// Pedido a medida: el negocio lo arma después de hablar por WhatsApp y el
// cliente lo ve y lo paga desde este enlace.
export const emailLinkPago = (pedido, items, enlace) => ({
  asunto: `Tu pedido ${pedido.codigo} está listo para pagar`,
  html: marco(
    `${escapar(pedido.nombre_cliente)}, tu pedido está listo para pagar`,
    `<p>Armamos tu pedido <strong>${escapar(pedido.codigo)}</strong> con lo que charlamos. Revisalo y pagalo de forma segura con Mercado Pago:</p>
${tablaItems(items)}
${Number(pedido.costo_envio) > 0 ? `<p style="text-align:right;margin:8px 0">Envío: ${pesos(pedido.costo_envio)}</p>` : ""}
<p style="font-size:17px;text-align:right;margin:12px 0"><strong>Total: ${pesos(pedido.total)}</strong></p>
${boton("Ver y pagar mi pedido", enlace)}`,
  ),
});
