import { Router } from "express";
import { crear, enlace, pagoManual, seguimiento } from "../controllers/admin.medida.controller.js";
import { guardarZonas, listarClientes, listarZonas } from "../controllers/admin.tienda.controller.js";
import { balance } from "../controllers/admin.balance.controller.js";
import { cambiarEstadoAdmin, listarAdmin } from "../controllers/resenas.controller.js";

// Panel, etapa 2 (tanda del 07/12): pedidos a medida, pagos por fuera,
// seguimiento, clientes, envíos, reseñas y balance. requiereAdmin se aplica en
// admin.routes.js.
const adminTienda = Router();

adminTienda.post("/pedidos/a-medida", crear);
adminTienda.post("/pedidos/:id/enlace", enlace);
adminTienda.post("/pedidos/:id/pago-manual", pagoManual);
adminTienda.patch("/pedidos/:id/seguimiento", seguimiento);
adminTienda.get("/clientes", listarClientes);
adminTienda.get("/envios", listarZonas);
adminTienda.put("/envios", guardarZonas);
adminTienda.get("/resenas", listarAdmin);
adminTienda.patch("/resenas/:id/estado", cambiarEstadoAdmin);
adminTienda.get("/balance", balance);

export default adminTienda;
