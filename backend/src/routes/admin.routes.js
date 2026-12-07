import { Router } from "express";
import requiereAdmin from "../middleware/requiereAdmin.js";
import adminProductos from "./admin.productos.routes.js";
import adminTaller from "./admin.taller.routes.js";
import adminFotos from "./admin.fotos.routes.js";
import adminPedidos from "./admin.pedidos.routes.js";
import adminTienda from "./admin.tienda.routes.js";

const admin = Router();

admin.use(requiereAdmin);
admin.use(adminProductos);
admin.use(adminTaller);
admin.use(adminFotos);
admin.use(adminTienda);
admin.use(adminPedidos);

export default admin;
