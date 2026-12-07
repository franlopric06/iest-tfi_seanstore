import { Router } from "express";
import { actualizarEstado, detalle, listar } from "../controllers/admin.pedidos.controller.js";
import { cambiarEstadoAdmin, listarAdmin } from "../controllers/arrepentimiento.controller.js";

// Pedidos y arrepentimientos del panel. requiereAdmin se aplica en admin.routes.js.
const adminPedidos = Router();

adminPedidos.get("/pedidos", listar);
adminPedidos.get("/pedidos/:id", detalle);
adminPedidos.patch("/pedidos/:id/estado", actualizarEstado);
adminPedidos.get("/arrepentimientos", listarAdmin);
adminPedidos.patch("/arrepentimientos/:id/estado", cambiarEstadoAdmin);

export default adminPedidos;
