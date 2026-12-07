import { email, texto } from "./comunes.js";
import { esCodigoPedido } from "../utils/codigos.js";

// Formulario del botón de arrepentimiento (RF33): código del pedido, nombre,
// email y un motivo opcional.
export const validarArrepentimiento = (cuerpo = {}) => {
  const codigo = String(cuerpo.pedido_codigo ?? "").trim().toUpperCase();
  if (!esCodigoPedido(codigo)) return { error: "Revisá el código del pedido (por ejemplo SS-0042)." };

  const nombre = texto(cuerpo.nombre, { minimo: 2, maximo: 100 });
  if (!nombre) return { error: "Falta tu nombre." };

  const correo = email(cuerpo.email);
  if (!correo) return { error: "Revisá tu email." };

  const motivo = texto(cuerpo.motivo, { maximo: 1000 });
  if (motivo === null) return { error: "El motivo puede tener hasta 1000 caracteres." };

  return { datos: { pedido_codigo: codigo, nombre, email: correo, motivo: motivo || null } };
};
