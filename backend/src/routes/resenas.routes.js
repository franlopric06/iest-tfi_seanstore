import { Router } from "express";
import requiereCliente from "../middleware/requiereCliente.js";
import { crearLimitePorIp } from "../middleware/limitePorIp.js";
import { crear, estado, listarDeProducto } from "../controllers/resenas.controller.js";

// Reseñas de productos (etapa 2). Leer es público; opinar pide cuenta.
const resenas = Router();

resenas.get("/productos/:slug/resenas", listarDeProducto);
resenas.get("/productos/:slug/resenas/estado", requiereCliente, estado);
resenas.post(
  "/productos/:slug/resenas",
  crearLimitePorIp({ maximo: 10, ventanaMs: 10 * 60 * 1000 }),
  requiereCliente,
  crear,
);

export default resenas;
