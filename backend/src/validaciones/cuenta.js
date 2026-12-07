import { email, telefono, texto } from "./comunes.js";

// Datos de las cuentas de clientes. La contraseña pide 8 caracteres como
// mínimo (los clientes no tienen el mismo riesgo que el panel, que pide 12) y
// bcrypt solo mira los primeros 72 bytes.

export const validarContrasenaCliente = (contrasena) => {
  if (typeof contrasena !== "string" || Array.from(contrasena).length < 8) {
    return "La contraseña tiene que tener al menos 8 caracteres.";
  }
  if (Buffer.byteLength(contrasena, "utf8") > 72) return "La contraseña es demasiado larga.";
  return null;
};

export const validarRegistro = (cuerpo = {}) => {
  const nombre = texto(cuerpo.nombre, { minimo: 2, maximo: 100 });
  if (!nombre) return { error: "Escribí tu nombre y apellido." };
  const correo = email(cuerpo.email);
  if (!correo) return { error: "Revisá tu email." };
  let tel = null;
  if (cuerpo.telefono) {
    tel = telefono(cuerpo.telefono);
    if (!tel) return { error: "Revisá tu teléfono." };
  }
  const errorContrasena = validarContrasenaCliente(cuerpo.contrasena);
  if (errorContrasena) return { error: errorContrasena };
  return { datos: { nombre, email: correo, telefono: tel, contrasena: cuerpo.contrasena } };
};

export const validarPerfil = (cuerpo = {}) => {
  const nombre = texto(cuerpo.nombre, { minimo: 2, maximo: 100 });
  if (!nombre) return { error: "Escribí tu nombre y apellido." };
  let tel = null;
  if (cuerpo.telefono) {
    tel = telefono(cuerpo.telefono);
    if (!tel) return { error: "Revisá tu teléfono." };
  }
  return { datos: { nombre, telefono: tel } };
};
