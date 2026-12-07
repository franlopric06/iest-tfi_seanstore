import jwt from "jsonwebtoken";

// Sesión del panel: dura 2 horas y lleva rol "admin" (los clientes llevan
// rol "cliente" y requiereAdmin los rechaza). La usan el ingreso del panel y
// el "Ingresar" común de la tienda.
export const firmarTokenAdmin = (administrador) =>
  jwt.sign({ email: administrador.email, rol: "admin" }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(administrador.id),
    expiresIn: "2h",
  });
