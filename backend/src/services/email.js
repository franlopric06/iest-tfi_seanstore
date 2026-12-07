// Único archivo que habla con Brevo (los emails automáticos de la tienda).
// La clave BREVO_API_KEY solo vive en el servidor. Si no está cargada, la tienda
// sigue funcionando: el email no sale y queda un aviso en el registro de Vercel.

const URL_BREVO = "https://api.brevo.com/v3/smtp/email";

export const emailConfigurado = () =>
  Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_REMITENTE);

// Nunca lanza un error: un email que no sale no tiene que romper un pedido ya pagado.
export const enviarEmail = async ({ para, nombre, asunto, html }) => {
  if (!emailConfigurado()) {
    console.warn(`Email sin enviar (falta configurar Brevo): ${asunto}`);
    return false;
  }

  try {
    const respuesta = await fetch(URL_BREVO, {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Sean's Store", email: process.env.EMAIL_REMITENTE },
        to: [{ email: para, name: nombre || para }],
        subject: asunto,
        htmlContent: html,
      }),
    });
    if (!respuesta.ok) {
      console.error(`Brevo respondió ${respuesta.status} al enviar: ${asunto}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`No se pudo enviar el email "${asunto}":`, error.message);
    return false;
  }
};
