// Reglas que se repiten en los formularios de la tienda (pedido, arrepentimiento).
// Devuelven el valor limpio o null, para que cada validación arme su mensaje.

export const texto = (valor, { minimo = 0, maximo }) => {
  if (typeof valor !== "string") return minimo === 0 && valor == null ? "" : null;
  const limpio = valor.trim();
  if (limpio.length < minimo || limpio.length > maximo) return null;
  return limpio;
};

const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const email = (valor) => {
  const limpio = texto(valor, { minimo: 5, maximo: 120 });
  if (!limpio) return null;
  const minusculas = limpio.toLowerCase();
  return PATRON_EMAIL.test(minusculas) ? minusculas : null;
};

// Acepta números con espacios, guiones, paréntesis o "+": guarda solo dígitos y el "+".
export const telefono = (valor) => {
  const limpio = texto(valor, { minimo: 6, maximo: 25 });
  if (!limpio || !/^[\d\s()+-]+$/.test(limpio)) return null;
  const normalizado = limpio.replace(/[\s()-]/g, "");
  const digitos = normalizado.replace(/\D/g, "");
  if (digitos.length < 6 || normalizado.length > 20) return null;
  return normalizado;
};

export const enteroEntre = (valor, minimo, maximo) => {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < minimo || numero > maximo) return null;
  return numero;
};
