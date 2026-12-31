import { consulta, transaccion } from "../db/conexion.js";
import { vencerDescuentos } from "../services/descuentos.js";
import { BASE_PRODUCTO, CAMPOS_PRODUCTO, FOTOS_TARJETA } from "./productos.controller.js";

// Sección de ofertas de la portada: una sola, con título y texto propios
// (por ejemplo «Ofertas por el Día de Reyes») y los productos que se elijan.
// Si está oculta o no tiene productos, la tienda no muestra nada.
const MAXIMO_PRODUCTOS = 24;

const SQL_SECCION = "SELECT s.titulo, s.bajada, s.visible FROM seccion_ofertas s WHERE s.id = 1";

const SQL_PRODUCTOS_TIENDA = `
  SELECT ${CAMPOS_PRODUCTO}, ${FOTOS_TARJETA} ${BASE_PRODUCTO}
  JOIN seccion_ofertas_productos o ON o.producto_id = p.id
  WHERE p.activo = TRUE
  ORDER BY o.orden`;

const SQL_PRODUCTOS_PANEL = `
  SELECT p.id, p.nombre, p.slug, p.precio, p.precio_anterior, p.descuento, p.activo,
    (SELECT json_build_object('url', f.url, 'alt', f.alt) FROM producto_fotos f
     WHERE f.producto_id = p.id ORDER BY f.orden LIMIT 1) AS foto
  FROM productos p
  JOIN seccion_ofertas_productos o ON o.producto_id = p.id
  ORDER BY o.orden`;

const leerSeccion = async () => (await consulta(SQL_SECCION)).rows[0] ?? { titulo: "Ofertas", bajada: null, visible: false };

// GET /api/ofertas (tienda)
export const verOfertas = async (_req, res, next) => {
  try {
    const seccion = await leerSeccion();
    if (!seccion.visible) {
      res.json({ visible: false });
      return;
    }
    await vencerDescuentos();
    const { rows } = await consulta(SQL_PRODUCTOS_TIENDA);
    res.json(rows.length ? { visible: true, titulo: seccion.titulo, bajada: seccion.bajada, productos: rows } : { visible: false });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/ofertas (panel): lo cargado, aunque esté oculta.
export const verOfertasAdmin = async (_req, res, next) => {
  try {
    await vencerDescuentos();
    const seccion = await leerSeccion();
    const { rows } = await consulta(SQL_PRODUCTOS_PANEL);
    res.json({ ...seccion, productos: rows });
  } catch (error) {
    next(error);
  }
};

const validar = ({ titulo, bajada, visible, productos } = {}) => {
  const limpio = typeof titulo === "string" ? titulo.trim().replace(/\s+/g, " ") : "";
  if (limpio.length < 2 || limpio.length > 60) return "El título tiene que tener entre 2 y 60 letras.";
  if (bajada !== undefined && bajada !== null && (typeof bajada !== "string" || bajada.trim().length > 120)) return "El texto puede tener hasta 120 letras.";
  if (typeof visible !== "boolean") return "Indicá si la sección se muestra.";
  if (!Array.isArray(productos) || productos.length > MAXIMO_PRODUCTOS || productos.some((id) => !Number.isInteger(id) || id < 1)) {
    return `Elegí hasta ${MAXIMO_PRODUCTOS} productos.`;
  }
  if (new Set(productos).size !== productos.length) return "Hay productos repetidos.";
  return null;
};

// PUT /api/admin/ofertas { titulo, bajada, visible, productos: [ids en orden] }
export const guardarOfertas = async (req, res, next) => {
  try {
    const error = validar(req.body);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    const { titulo, bajada, visible, productos } = req.body;
    const resultado = await transaccion(async (q) => {
      if (productos.length) {
        const { rows } = await q("SELECT id FROM productos WHERE id = ANY($1::int[])", [productos]);
        if (rows.length !== productos.length) return "Algún producto elegido ya no existe.";
      }
      await q(
        `INSERT INTO seccion_ofertas (id, titulo, bajada, visible) VALUES (1, $1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET titulo = $1, bajada = $2, visible = $3 -- UPDATE seccion_ofertas`,
        [titulo.trim().replace(/\s+/g, " "), bajada?.trim() || null, visible],
      );
      await q("DELETE FROM seccion_ofertas_productos");
      for (const [indice, id] of productos.entries()) {
        await q("INSERT INTO seccion_ofertas_productos (producto_id, orden) VALUES ($1, $2)", [id, indice + 1]);
      }
      return null;
    });
    if (resultado) {
      res.status(400).json({ error: resultado });
      return;
    }
    await verOfertasAdmin(req, res, next);
  } catch (error) {
    next(error);
  }
};
