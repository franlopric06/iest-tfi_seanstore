import { detectarTipoImagen } from "./imagen.js";

// Diseño que sube el cliente (RF06). 06-DISENO-UI.md dice "hasta 5 MB", pero
// Vercel no deja pasar pedidos de más de 4,5 MB por una función, así que el
// límite queda en 4 MB. Solo PNG o JPG, revisando los bytes del archivo.
export const TAMANO_MAXIMO_DISENO = 4 * 1024 * 1024;

const TIPOS_PERMITIDOS = ["image/png", "image/jpeg"];

export const validarDiseno = (archivo) => {
  if (!archivo?.buffer || archivo.buffer.length === 0) {
    return { error: "Elegí la imagen de tu diseño." };
  }
  if (archivo.buffer.length > TAMANO_MAXIMO_DISENO) {
    return { error: "Tu diseño pesa más de 4 MB." };
  }
  const tipo = detectarTipoImagen(archivo.buffer);
  if (!TIPOS_PERMITIDOS.includes(tipo)) {
    return { error: "Tu diseño tiene que ser una imagen PNG o JPG." };
  }
  return { tipo };
};
