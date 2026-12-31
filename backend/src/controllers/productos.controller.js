import { consulta } from "../db/conexion.js";
import { vencerDescuentos } from "../services/descuentos.js";

const CAMPOS = `
  p.codigo, p.slug, p.nombre,
  json_build_object('slug', c.slug, 'nombre', c.nombre) AS categoria,
  p.talles, p.colores, p.descripcion, p.precio, p.precio_anterior,
  p.descuento, to_char(p.descuento_hasta, 'YYYY-MM-DD') AS descuento_hasta, p.stock, p.guia_talles, p.personalizable,
  CASE WHEN f.url IS NULL THEN NULL
       ELSE json_build_object('url', f.url, 'alt', f.alt, 'generada_con_ia', f.generada_con_ia)
  END AS foto,
  (SELECT ROUND(AVG(r.estrellas)::numeric, 1)::float FROM resenas r
   WHERE r.producto_id = p.id AND r.estado = 'publicada') AS resenas_promedio,
  (SELECT COUNT(*)::int FROM resenas r
   WHERE r.producto_id = p.id AND r.estado = 'publicada') AS resenas_cantidad
`;

const BASE = `
  FROM productos p
  JOIN categorias c ON c.id = p.categoria_id
  LEFT JOIN producto_fotos f ON f.producto_id = p.id AND f.orden = 1
`;

const TODAS_LAS_FOTOS = `
  (SELECT COALESCE(
    json_agg(
      json_build_object('url', g.url, 'alt', g.alt, 'generada_con_ia', g.generada_con_ia, 'orden', g.orden)
      ORDER BY g.orden
    ), '[]'::json)
   FROM producto_fotos g
   WHERE g.producto_id = p.id) AS fotos,
  (SELECT COALESCE(
    json_agg(json_build_object('color', v.color, 'talle', NULLIF(v.talle, ''), 'stock', v.stock) ORDER BY v.id),
    '[]'::json)
   FROM producto_variantes v
   WHERE v.producto_id = p.id) AS variantes
`;

// Para la tarjeta del catálogo: hasta 6 fotos en orden, así se pueden
// deslizar sin cargar de más (el detalle trae todas).
const FOTOS_TARJETA = `
  (SELECT COALESCE(
    json_agg(json_build_object('url', g.url, 'alt', g.alt, 'generada_con_ia', g.generada_con_ia) ORDER BY g.orden),
    '[]'::json)
   FROM (SELECT url, alt, generada_con_ia, orden FROM producto_fotos
         WHERE producto_id = p.id ORDER BY orden LIMIT 6) g) AS fotos
`;

// Orden del catálogo (RF03). Cada opción es SQL fijo: lo que manda el
// navegador solo elige una clave, nunca se pega en la consulta.
const ORDENES = {
  precio_asc: "p.precio ASC NULLS LAST, p.nombre",
  precio_desc: "p.precio DESC NULLS LAST, p.nombre",
  nuevos: "p.creado_en DESC, p.nombre",
  vendidos: "p.vendidos DESC, p.nombre",
};

// Saca tildes para buscar "ceramica" y encontrar "Cerámica".
const SIN_TILDES = (campo) =>
  `translate(lower(${campo}), 'áéíóúüñ', 'aeiouun')`;

const normalizarBusqueda = (texto) =>
  String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .slice(0, 60);

export const listarProductos = async (req, res) => {
  const { categoria, destacados, buscar, orden } = req.query;
  const condiciones = ["p.activo = TRUE"];
  const parametros = [];

  if (categoria) {
    parametros.push(categoria);
    condiciones.push(`c.slug = $${parametros.length}`);
  }
  if (destacados === "1") {
    condiciones.push("p.destacado = TRUE");
  }
  if (req.query.descuento === "1") {
    condiciones.push("p.descuento > 0");
  }
  const buscado = typeof buscar === "string" ? normalizarBusqueda(buscar) : "";
  if (buscado) {
    parametros.push(`%${buscado.replace(/[%_\\]/g, (letra) => `\\${letra}`)}%`);
    const n = parametros.length;
    condiciones.push(
      `(${SIN_TILDES("p.nombre")} LIKE $${n} OR ${SIN_TILDES("coalesce(p.descripcion, '')")} LIKE $${n})`,
    );
  }

  let sql = `SELECT ${CAMPOS}, ${FOTOS_TARJETA} ${BASE} WHERE ${condiciones.join(" AND ")}`;

  if (destacados === "1") {
    sql += " ORDER BY p.id LIMIT 4";
  } else if (ORDENES[orden]) {
    sql += ` ORDER BY ${ORDENES[orden]}`;
  } else {
    sql += " ORDER BY c.orden, p.nombre";
  }

  await vencerDescuentos();
  const { rows } = await consulta(sql, parametros);
  res.json(rows);
};

export const obtenerProducto = async (req, res) => {
  const { slug } = req.params;

  const sql = `
    SELECT ${CAMPOS}, ${TODAS_LAS_FOTOS} ${BASE}
    WHERE p.activo = TRUE AND p.slug = $1
  `;

  await vencerDescuentos();
  const { rows } = await consulta(sql, [slug]);

  if (rows.length === 0) {
    return res.status(404).json({ error: "No encontramos este producto." });
  }

  res.json(rows[0]);
};

// La sección de ofertas muestra los productos con las mismas columnas que el catálogo.
export { CAMPOS as CAMPOS_PRODUCTO, BASE as BASE_PRODUCTO, FOTOS_TARJETA };
