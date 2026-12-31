import { consulta } from "../db/conexion.js";
import { generarSlug } from "../utils/generarSlug.js";

// POST /api/admin/categorias { nombre }: crea una categoría nueva desde el
// formulario de producto. Queda última en el orden y con su slug para el catálogo.
export const crearCategoria = async (req, res, next) => {
  try {
    const nombre = typeof req.body?.nombre === "string" ? req.body.nombre.trim().replace(/\s+/g, " ") : "";
    if (nombre.length < 2 || nombre.length > 50) {
      res.status(400).json({ error: "El nombre de la categoría tiene que tener entre 2 y 50 letras." });
      return;
    }
    const { rows: existentes } = await consulta("SELECT id, nombre, slug, orden FROM categorias");
    if (existentes.some((categoria) => categoria.nombre.toLowerCase() === nombre.toLowerCase())) {
      res.status(409).json({ error: "Ya existe una categoría con ese nombre." });
      return;
    }
    const slug = generarSlug(nombre, existentes.map((categoria) => categoria.slug)).slice(0, 50);
    const orden = Math.max(0, ...existentes.map((categoria) => categoria.orden ?? 0)) + 1;
    const { rows } = await consulta(
      "INSERT INTO categorias (nombre, slug, orden) VALUES ($1, $2, $3) RETURNING id, nombre, slug, orden",
      [nombre, slug, orden],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
};
