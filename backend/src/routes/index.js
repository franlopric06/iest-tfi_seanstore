import { Router } from "express";
import salud from "./salud.routes.js";
import categorias from "./categorias.routes.js";
import ofertas from "./ofertas.routes.js";
import productos from "./productos.routes.js";
import auth from "./auth.routes.js";
import taller from "./taller.routes.js";
import compras from "./compras.routes.js";
import cuentas from "./cuentas.routes.js";
import envios from "./envios.routes.js";
import resenas from "./resenas.routes.js";
import admin from "./admin.routes.js";

const rutas = Router();

rutas.use(salud);
rutas.use(categorias);
rutas.use(ofertas);
rutas.use(productos);
rutas.use(auth);
rutas.use(taller);
rutas.use(compras);
rutas.use(cuentas);
rutas.use(envios);
rutas.use(resenas);
rutas.use("/admin", admin);

export default rutas;
