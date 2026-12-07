import { consulta, transaccion } from "../db/conexion.js";
import { SQL_SINCRONIZAR_STOCK } from "../services/stock.js";

// Stock por color y talle desde el panel (etapa 2).
// GET devuelve la grilla del producto; PUT la reemplaza entera.

const esId = (id) => /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
const MAXIMO_STOCK = 1000000;

const SQL_PRODUCTO = "SELECT id, colores, talles FROM productos WHERE id = $1";
const SQL_VARIANTES = `
  SELECT color, talle, stock FROM producto_variantes
  WHERE producto_id = $1 ORDER BY id
`;

const respuesta = (producto, variantes, stock) => ({
  colores: producto.colores ?? [],
  talles: producto.talles ?? [],
  stock,
  variantes: variantes.map((v) => ({ color: v.color, talle: v.talle || null, stock: v.stock })),
});

export const obtenerVariantes = async (req, res, next) => {
  try {
    if (!esId(req.params.id)) {
      res.status(400).json({ error: "Producto inválido." });
      return;
    }
    const { rows } = await consulta(SQL_PRODUCTO, [Number(req.params.id)]);
    if (rows.length === 0) {
      res.status(404).json({ error: "No encontramos ese producto." });
      return;
    }
    const { rows: variantes } = await consulta(SQL_VARIANTES, [rows[0].id]);
    const total = variantes.reduce((suma, v) => suma + v.stock, 0);
    res.json(respuesta(rows[0], variantes, total));
  } catch (error) {
    next(error);
  }
};

// Revisa la grilla: cada fila con un color y un talle del producto (o sin
// talle si el producto no tiene), sin repetir, y stock entero de 0 a un millón.
export const validarVariantes = (variantes, producto) => {
  if (!Array.isArray(variantes)) return "Mandá la lista de colores y talles con su stock.";
  const talles = producto.talles ?? [];
  const vistas = new Set();
  for (const variante of variantes) {
    const color = variante?.color;
    const talle = variante?.talle ?? "";
    if (!(producto.colores ?? []).includes(color)) return `El color «${color}» no está cargado en el producto.`;
    if (talles.length === 0 ? talle !== "" : !talles.includes(talle)) {
      return `El talle «${talle}» no está cargado en el producto.`;
    }
    const clave = `${color}|${talle}`;
    if (vistas.has(clave)) return `${color} ${talle} está repetido.`;
    vistas.add(clave);
    if (!Number.isInteger(variante.stock) || variante.stock < 0 || variante.stock > MAXIMO_STOCK) {
      return `El stock de ${color}${talle ? ` ${talle}` : ""} tiene que ser un número entero de 0 en adelante.`;
    }
  }
  return null;
};

export const guardarVariantes = async (req, res, next) => {
  try {
    if (!esId(req.params.id)) {
      res.status(400).json({ error: "Producto inválido." });
      return;
    }
    const id = Number(req.params.id);
    const resultado = await transaccion(async (q) => {
      const { rows } = await q(`${SQL_PRODUCTO} FOR UPDATE`, [id]);
      if (rows.length === 0) return { status: 404, error: "No encontramos ese producto." };
      const error = validarVariantes(req.body?.variantes, rows[0]);
      if (error) return { status: 400, error };

      await q("DELETE FROM producto_variantes WHERE producto_id = $1", [id]);
      for (const variante of req.body.variantes) {
        await q(
          "INSERT INTO producto_variantes (producto_id, color, talle, stock) VALUES ($1, $2, $3, $4)",
          [id, variante.color, variante.talle ?? "", variante.stock],
        );
      }
      const { rows: total } = await q(SQL_SINCRONIZAR_STOCK, [id]);
      const { rows: variantes } = await q(SQL_VARIANTES, [id]);
      return { cuerpo: respuesta(rows[0], variantes, total[0].stock) };
    });

    if (resultado.error) {
      res.status(resultado.status).json({ error: resultado.error });
      return;
    }
    res.json(resultado.cuerpo);
  } catch (error) {
    next(error);
  }
};
