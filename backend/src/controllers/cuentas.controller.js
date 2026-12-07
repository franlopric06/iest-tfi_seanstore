import bcrypt from "bcrypt";
import { createHash, randomBytes } from "node:crypto";
import { consulta, transaccion } from "../db/conexion.js";
import { firmarTokenCliente } from "../middleware/requiereCliente.js";
import { firmarTokenAdmin } from "../utils/tokenAdmin.js";
import { email as validarEmail } from "../validaciones/comunes.js";
import { validarContrasenaCliente, validarPerfil, validarRegistro } from "../validaciones/cuenta.js";
import { enviarEmail } from "../services/email.js";
import { emailBienvenida, emailRecuperar } from "../services/plantillasEmail.js";

// Cuentas de clientes (etapa 2, RF20-RF23): crear cuenta, ingresar, recuperar
// la contraseña por email, ver y editar los datos y "Mis pedidos".

const COSTO_BCRYPT = 12;
const HASH_FALSO = "$2b$12$6jfiio/JvVUzYof5CQ3.Qe8E4HVnC5kqRpiPZ8xtfG3j4itsQRYpW";
const UNA_HORA_MS = 60 * 60 * 1000;
const ERROR_CREDENCIALES = { error: "Email o contraseña incorrectos." };

const publico = (usuario) => ({
  id: usuario.id,
  nombre: usuario.nombre,
  email: usuario.email,
  telefono: usuario.telefono,
});

const conSesion = (usuario) => ({ token: firmarTokenCliente(usuario), usuario: publico(usuario) });

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

const sitio = () => process.env.FRONTEND_URL || "http://localhost:5173";

const sinSecreto = (res) => {
  if (process.env.JWT_SECRET) return false;
  res.status(503).json({ error: "Las cuentas no están configuradas." });
  return true;
};

// POST /api/cuentas/registro
export const registrar = async (req, res, next) => {
  try {
    if (sinSecreto(res)) return;
    const { datos, error } = validarRegistro(req.body);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    const hash = await bcrypt.hash(datos.contrasena, COSTO_BCRYPT);
    const { rows } = await consulta(
      `INSERT INTO usuarios (nombre, email, password_hash, telefono) VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING RETURNING *`,
      [datos.nombre, datos.email, hash, datos.telefono],
    );
    if (rows.length === 0) {
      res.status(409).json({ error: "Ya hay una cuenta con ese email. Ingresá o recuperá tu contraseña." });
      return;
    }
    const usuario = rows[0];
    const { asunto, html } = emailBienvenida(usuario);
    await enviarEmail({ para: usuario.email, nombre: usuario.nombre, asunto, html });
    res.status(201).json(conSesion(usuario));
  } catch (error) {
    next(error);
  }
};

// El "Ingresar" de la tienda sirve también para el negocio: si el email y la
// contraseña son los del panel, devuelve la sesión del panel (rol "admin") y
// la tienda lo lleva al panel. La protección es la contraseña y el límite de
// intentos, no esconder la dirección.
const ingresoAdmin = async (correo, contrasena) => {
  const { rows } = await consulta(
    "SELECT id, email, contrasena_hash FROM administradores WHERE email = $1 LIMIT 1",
    [correo],
  );
  const administrador = rows[0];
  if (!administrador || !(await bcrypt.compare(contrasena, administrador.contrasena_hash))) return null;
  return administrador;
};

// POST /api/cuentas/ingresar. Compara siempre contra un hash (aunque el email
// no exista) para no dar pistas de qué emails tienen cuenta.
export const ingresar = async (req, res, next) => {
  try {
    if (sinSecreto(res)) return;
    const correo = validarEmail(req.body?.email);
    const contrasena = req.body?.contrasena;
    if (!correo || typeof contrasena !== "string" || !contrasena) {
      res.status(401).json(ERROR_CREDENCIALES);
      return;
    }
    const administrador = await ingresoAdmin(correo, contrasena);
    if (administrador) {
      res.json({ rol: "admin", token: firmarTokenAdmin(administrador) });
      return;
    }
    const { rows } = await consulta("SELECT * FROM usuarios WHERE email = $1", [correo]);
    const usuario = rows[0];
    const coincide = await bcrypt.compare(contrasena, usuario?.password_hash ?? HASH_FALSO);
    if (!usuario || !coincide) {
      res.status(401).json(ERROR_CREDENCIALES);
      return;
    }
    res.json(conSesion(usuario));
  } catch (error) {
    next(error);
  }
};

// GET /api/cuentas/yo
export const yo = async (req, res, next) => {
  try {
    const { rows } = await consulta("SELECT * FROM usuarios WHERE id = $1", [req.cliente.id]);
    if (rows.length === 0) {
      res.status(401).json({ error: "Ingresá a tu cuenta para continuar." });
      return;
    }
    res.json(publico(rows[0]));
  } catch (error) {
    next(error);
  }
};

// PATCH /api/cuentas/yo: nombre y teléfono (el email no se cambia).
export const actualizar = async (req, res, next) => {
  try {
    const { datos, error } = validarPerfil(req.body);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    const { rows } = await consulta(
      "UPDATE usuarios SET nombre = $1, telefono = $2 WHERE id = $3 RETURNING *",
      [datos.nombre, datos.telefono, req.cliente.id],
    );
    if (rows.length === 0) {
      res.status(401).json({ error: "Ingresá a tu cuenta para continuar." });
      return;
    }
    res.json(publico(rows[0]));
  } catch (error) {
    next(error);
  }
};

// GET /api/cuentas/pedidos: los pedidos hechos con la sesión iniciada.
const SQL_MIS_PEDIDOS = `
  SELECT p.codigo, p.estado, p.tipo_entrega, p.metodo_pago, p.total, p.creado_en,
         p.numero_seguimiento, p.origen, p.token_pago,
    (SELECT json_agg(json_build_object(
        'nombre', i.nombre_producto, 'cantidad', i.cantidad, 'talle', i.talle, 'color', i.color,
        'slug', pr.slug, 'foto', COALESCE(i.diseno_url,
          (SELECT f.url FROM producto_fotos f WHERE f.producto_id = i.producto_id ORDER BY f.orden LIMIT 1)),
        'puede_resenar', p.estado = 'entregado' AND NOT EXISTS (
          SELECT 1 FROM resenas r WHERE r.producto_id = i.producto_id AND r.usuario_id = $1)
      ) ORDER BY i.id)
     FROM pedido_items i JOIN productos pr ON pr.id = i.producto_id WHERE i.pedido_id = p.id) AS items
  FROM pedidos p
  WHERE p.usuario_id = $1
  ORDER BY p.creado_en DESC
  LIMIT 100
`;

export const misPedidos = async (req, res, next) => {
  try {
    const { rows } = await consulta(SQL_MIS_PEDIDOS, [req.cliente.id]);
    // El enlace de pago solo se muestra mientras falta pagar.
    res.json(
      rows.map(({ token_pago, ...pedido }) => ({
        ...pedido,
        enlace_pago:
          pedido.estado === "pendiente_pago" && token_pago
            ? `/pagar/${pedido.codigo}?t=${token_pago}`
            : null,
      })),
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/cuentas/recuperar: siempre responde lo mismo, exista o no la
// cuenta. Si existe, manda un enlace que vence en 1 hora.
export const recuperar = async (req, res, next) => {
  try {
    const correo = validarEmail(req.body?.email);
    if (!correo) {
      res.status(400).json({ error: "Revisá tu email." });
      return;
    }
    const { rows } = await consulta("SELECT * FROM usuarios WHERE email = $1", [correo]);
    const usuario = rows[0];
    if (usuario) {
      const token = randomBytes(32).toString("hex");
      await consulta(
        "INSERT INTO tokens_recuperacion (usuario_id, token_hash, vence_en) VALUES ($1, $2, $3)",
        [usuario.id, hashToken(token), new Date(Date.now() + UNA_HORA_MS)],
      );
      const enlace = `${sitio()}/restablecer?token=${token}`;
      const { asunto, html } = emailRecuperar(usuario, enlace);
      await enviarEmail({ para: usuario.email, nombre: usuario.nombre, asunto, html });
    }
    res.json({ mensaje: "Si hay una cuenta con ese email, te mandamos un enlace para cambiar la contraseña." });
  } catch (error) {
    next(error);
  }
};

// POST /api/cuentas/restablecer: usa el enlace del email una sola vez.
export const restablecer = async (req, res, next) => {
  try {
    if (sinSecreto(res)) return;
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const errorContrasena = validarContrasenaCliente(req.body?.contrasena);
    if (!/^[a-f0-9]{64}$/.test(token)) {
      res.status(400).json({ error: "El enlace no es válido. Pedí uno nuevo." });
      return;
    }
    if (errorContrasena) {
      res.status(400).json({ error: errorContrasena });
      return;
    }
    const hash = await bcrypt.hash(req.body.contrasena, COSTO_BCRYPT);
    const usuario = await transaccion(async (q) => {
      const { rows } = await q(
        `UPDATE tokens_recuperacion SET usado = TRUE
         WHERE token_hash = $1 AND NOT usado AND vence_en > NOW()
         RETURNING usuario_id`,
        [hashToken(token)],
      );
      if (rows.length === 0) return null;
      const { rows: usuarios } = await q(
        "UPDATE usuarios SET password_hash = $1 WHERE id = $2 RETURNING *",
        [hash, rows[0].usuario_id],
      );
      return usuarios[0] ?? null;
    });
    if (!usuario) {
      res.status(400).json({ error: "El enlace venció o ya se usó. Pedí uno nuevo." });
      return;
    }
    res.json(conSesion(usuario));
  } catch (error) {
    next(error);
  }
};
