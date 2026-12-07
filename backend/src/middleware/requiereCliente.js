import jwt from "jsonwebtoken";

// Sesión de los clientes con cuenta (etapa 2, RF20-RF23). Usa el mismo
// JWT_SECRET que el panel, pero con rol "cliente": requiereAdmin rechaza estos
// tokens y acá se rechazan los del panel.

const ERROR_AUTENTICACION = { error: "Ingresá a tu cuenta para continuar." };

const leerCliente = (req) => {
  const secreto = process.env.JWT_SECRET;
  const coincidencia = req.get("authorization")?.match(/^Bearer\s+(.+)$/i);
  if (!secreto || !coincidencia) return null;
  try {
    const carga = jwt.verify(coincidencia[1], secreto, { algorithms: ["HS256"] });
    if (carga.rol !== "cliente" || !/^[1-9]\d*$/.test(String(carga.sub))) return null;
    return { id: Number(carga.sub), email: carga.email };
  } catch {
    return null;
  }
};

export const firmarTokenCliente = (usuario) =>
  jwt.sign({ email: usuario.email, rol: "cliente" }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(usuario.id),
    expiresIn: "30d",
  });

export default function requiereCliente(req, res, next) {
  if (!process.env.JWT_SECRET) {
    res.status(503).json({ error: "Las cuentas no están configuradas." });
    return;
  }
  const cliente = leerCliente(req);
  if (!cliente) {
    res.status(401).json(ERROR_AUTENTICACION);
    return;
  }
  req.cliente = cliente;
  next();
}

// Para rutas que sirven con o sin cuenta (ej. crear un pedido): si hay una
// sesión de cliente válida la deja en req.cliente; si no, sigue igual.
export const clienteOpcional = (req, _res, next) => {
  req.cliente = leerCliente(req);
  next();
};
