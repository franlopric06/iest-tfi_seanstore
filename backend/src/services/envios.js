// Costo del envío a domicilio (etapa 2). El negocio carga un costo por zona
// desde el panel (tabla zonas_envio). Tinogasta tiene su propia zona, que se
// usa cuando el código postal es 5340. Una zona sin costo cargado no se cobra
// online: el envío queda "a coordinar" por WhatsApp, como antes.
// Más adelante, con las credenciales de MiCorreo, este archivo puede pedirle el
// costo a Correo Argentino sin cambiar nada más.

export const CP_TINOGASTA = "5340";

// Acepta "5340", "K5340" o "K5340ABC" y devuelve los 4 números.
export const numeroPostal = (codigo) => String(codigo ?? "").match(/\d{4}/)?.[0] ?? null;

export const SQL_ZONAS = "SELECT clave, nombre, costo FROM zonas_envio ORDER BY orden, nombre";

export const calcularEnvio = async (q, { provincia, codigoPostal }) => {
  const { rows } = await q("SELECT clave, nombre, costo FROM zonas_envio WHERE clave = ANY($1::text[])", [
    [provincia, "tinogasta"],
  ]);
  const porClave = new Map(rows.map((zona) => [zona.clave, zona]));
  const zonaProvincia = porClave.get(provincia);
  if (!zonaProvincia || provincia === "tinogasta") return null;

  const local = porClave.get("tinogasta");
  const esTinogasta = provincia === "catamarca" && numeroPostal(codigoPostal) === CP_TINOGASTA;
  const zona = esTinogasta && local?.costo != null ? local : zonaProvincia;
  return {
    provincia: zonaProvincia.nombre,
    costo: zona.costo === null ? 0 : Number(zona.costo),
    aCoordinar: zona.costo === null,
  };
};
