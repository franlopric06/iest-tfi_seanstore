import { consulta } from "../db/conexion.js";
import { texto } from "../validaciones/comunes.js";

// Reseñas verificadas (etapa 2, RF27-RF29). Solo puede opinar un cliente con
// cuenta que recibió el producto (un pedido suyo "entregado" que lo incluya).
// Se publican solas; el negocio puede ocultarlas desde el panel, pero no
// editarlas. Una reseña por cliente y producto.

const esSlug = (slug) => typeof slug === "string" && /^[a-z0-9-]{1,140}$/.test(slug);

// "Lucía Gómez" → "Lucía G." (nombre e inicial del apellido, 05-DATOS.md).
export const nombreMostrado = (nombre) => {
  const partes = String(nombre ?? "").trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "Cliente";
  const [primero, ...resto] = partes;
  const apellido = resto.at(-1);
  return (apellido ? `${primero} ${apellido[0].toUpperCase()}.` : primero).slice(0, 60);
};

const SQL_PUBLICAS = `
  SELECT r.id, r.nombre_mostrado, r.estrellas, r.comentario, r.creado_en
  FROM resenas r JOIN productos p ON p.id = r.producto_id
  WHERE p.slug = $1 AND r.estado = 'publicada'
  ORDER BY r.creado_en DESC
  LIMIT 50
`;

// GET /api/productos/:slug/resenas
export const listarDeProducto = async (req, res, next) => {
  try {
    if (!esSlug(req.params.slug)) {
      res.status(400).json({ error: "Producto inválido." });
      return;
    }
    const { rows } = await consulta(SQL_PUBLICAS, [req.params.slug]);
    const cantidad = rows.length;
    const promedio = cantidad
      ? Math.round((rows.reduce((suma, r) => suma + r.estrellas, 0) / cantidad) * 10) / 10
      : null;
    res.json({ promedio, cantidad, resenas: rows });
  } catch (error) {
    next(error);
  }
};

// El pedido entregado que habilita a opinar (el más reciente).
const SQL_HABILITA = `
  SELECT p.id AS producto_id, pe.id AS pedido_id,
    EXISTS (SELECT 1 FROM resenas r WHERE r.producto_id = p.id AND r.usuario_id = $2) AS ya_reseno
  FROM productos p
  LEFT JOIN LATERAL (
    SELECT pe.id FROM pedidos pe JOIN pedido_items i ON i.pedido_id = pe.id
    WHERE pe.usuario_id = $2 AND pe.estado = 'entregado' AND i.producto_id = p.id
    ORDER BY pe.entregado_en DESC NULLS LAST LIMIT 1
  ) pe ON TRUE
  WHERE p.slug = $1
`;

const estadoPara = async (slug, usuarioId) => {
  const { rows } = await consulta(SQL_HABILITA, [slug, usuarioId]);
  const fila = rows[0];
  if (!fila) return { existe: false };
  if (fila.ya_reseno) return { existe: true, puede: false, motivo: "ya_reseno" };
  if (!fila.pedido_id) return { existe: true, puede: false, motivo: "sin_compra" };
  return { existe: true, puede: true, productoId: fila.producto_id, pedidoId: fila.pedido_id };
};

// GET /api/productos/:slug/resenas/estado (con sesión de cliente)
export const estado = async (req, res, next) => {
  try {
    if (!esSlug(req.params.slug)) {
      res.status(400).json({ error: "Producto inválido." });
      return;
    }
    const resultado = await estadoPara(req.params.slug, req.cliente.id);
    if (!resultado.existe) {
      res.status(404).json({ error: "No encontramos ese producto." });
      return;
    }
    res.json({ puede: resultado.puede, motivo: resultado.motivo ?? null });
  } catch (error) {
    next(error);
  }
};

// POST /api/productos/:slug/resenas (con sesión de cliente)
export const crear = async (req, res, next) => {
  try {
    if (!esSlug(req.params.slug)) {
      res.status(400).json({ error: "Producto inválido." });
      return;
    }
    const estrellas = Number(req.body?.estrellas);
    if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5) {
      res.status(400).json({ error: "Elegí de 1 a 5 estrellas." });
      return;
    }
    const comentario = texto(req.body?.comentario, { maximo: 500 });
    if (comentario === null) {
      res.status(400).json({ error: "El comentario puede tener hasta 500 caracteres." });
      return;
    }

    const resultado = await estadoPara(req.params.slug, req.cliente.id);
    if (!resultado.existe) {
      res.status(404).json({ error: "No encontramos ese producto." });
      return;
    }
    if (!resultado.puede) {
      res.status(403).json({
        error:
          resultado.motivo === "ya_reseno"
            ? "Ya dejaste tu opinión sobre este producto."
            : "Podés opinar cuando recibas este producto.",
      });
      return;
    }

    const { rows: usuarios } = await consulta("SELECT nombre FROM usuarios WHERE id = $1", [req.cliente.id]);
    const { rows } = await consulta(
      `INSERT INTO resenas (producto_id, usuario_id, pedido_id, nombre_mostrado, estrellas, comentario)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (producto_id, usuario_id) DO NOTHING
       RETURNING id, nombre_mostrado, estrellas, comentario, creado_en`,
      [resultado.productoId, req.cliente.id, resultado.pedidoId, nombreMostrado(usuarios[0]?.nombre), estrellas, comentario || null],
    );
    if (rows.length === 0) {
      res.status(403).json({ error: "Ya dejaste tu opinión sobre este producto." });
      return;
    }
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
};

// Panel: todas las reseñas, con producto y cliente.
const SQL_ADMIN = `
  SELECT r.id, r.estrellas, r.comentario, r.estado, r.creado_en, r.nombre_mostrado,
         p.nombre AS producto, p.slug, u.email
  FROM resenas r
  JOIN productos p ON p.id = r.producto_id
  JOIN usuarios u ON u.id = r.usuario_id
  ORDER BY r.creado_en DESC
  LIMIT 300
`;

export const listarAdmin = async (_req, res, next) => {
  try {
    const { rows } = await consulta(SQL_ADMIN);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const cambiarEstadoAdmin = async (req, res, next) => {
  try {
    const { estado: nuevo } = req.body ?? {};
    if (!/^[1-9]\d*$/.test(req.params.id) || !["publicada", "oculta"].includes(nuevo)) {
      res.status(400).json({ error: "Datos inválidos." });
      return;
    }
    const { rows } = await consulta(
      "UPDATE resenas SET estado = $1 WHERE id = $2 RETURNING id, estado",
      [nuevo, Number(req.params.id)],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "No encontramos esa reseña." });
      return;
    }
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};
