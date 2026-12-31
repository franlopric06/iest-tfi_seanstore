import { consulta, transaccion } from "../db/conexion.js";
import { SQL_ZONAS } from "../services/envios.js";

// Panel (etapa 2): clientes registrados y costos de envío por zona.

// GET /api/admin/clientes: quién se registró, cuántos pedidos hizo y cuánto gastó.
// Cuenta los pedidos atados a la cuenta y también los que hizo sin iniciar
// sesión con el mismo email (si no, una compra como invitado no aparecía).
const SQL_CLIENTES = `
  SELECT u.id, u.nombre, u.email, u.telefono, u.creado_en,
    COUNT(p.id) FILTER (WHERE p.estado NOT IN ('pendiente_pago', 'cancelado', 'devuelto'))::int AS pedidos,
    COALESCE(SUM(p.total) FILTER (WHERE p.estado NOT IN ('pendiente_pago', 'cancelado', 'devuelto')), 0) AS total_gastado,
    MAX(p.creado_en) AS ultimo_pedido
  FROM usuarios u
  LEFT JOIN pedidos p
    ON p.usuario_id = u.id
    OR (p.usuario_id IS NULL AND LOWER(p.email) = LOWER(u.email))
  GROUP BY u.id
  ORDER BY u.creado_en DESC
  LIMIT 1000
`;

export const listarClientes = async (_req, res, next) => {
  try {
    const { rows } = await consulta(SQL_CLIENTES);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

const numerica = (zona) => ({ ...zona, costo: zona.costo === null ? null : Number(zona.costo) });

export const listarZonas = async (_req, res, next) => {
  try {
    const { rows } = await consulta(SQL_ZONAS);
    res.json(rows.map(numerica));
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/envios { zonas: [{ clave, costo }] }. costo null = a coordinar.
export const guardarZonas = async (req, res, next) => {
  try {
    const zonas = req.body?.zonas;
    if (!Array.isArray(zonas) || zonas.length === 0 || zonas.length > 50) {
      res.status(400).json({ error: "Mandá la lista de zonas." });
      return;
    }
    for (const zona of zonas) {
      const valido =
        typeof zona?.clave === "string" &&
        (zona.costo === null || (Number.isFinite(zona.costo) && zona.costo >= 0 && zona.costo <= 10000000));
      if (!valido) {
        res.status(400).json({ error: "Revisá los costos: tienen que ser números de 0 en adelante." });
        return;
      }
    }
    const filas = await transaccion(async (q) => {
      for (const zona of zonas) {
        await q("UPDATE zonas_envio SET costo = $1 WHERE clave = $2", [
          zona.costo === null ? null : (Math.round(zona.costo * 100) / 100).toFixed(2),
          zona.clave,
        ]);
      }
      const { rows } = await q(SQL_ZONAS);
      return rows;
    });
    res.json(filas.map(numerica));
  } catch (error) {
    next(error);
  }
};
