import { Router } from "express";
import { consulta } from "../db/conexion.js";
import { SQL_ZONAS } from "../services/envios.js";

// GET /api/envios/zonas: provincias y costos para el checkout (públicos).
const envios = Router();

envios.get("/envios/zonas", async (_req, res, next) => {
  try {
    const { rows } = await consulta(SQL_ZONAS);
    res.json(rows.map((zona) => ({ ...zona, costo: zona.costo === null ? null : Number(zona.costo) })));
  } catch (error) {
    next(error);
  }
});

export default envios;
