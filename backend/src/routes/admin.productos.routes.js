import { Router } from "express";
import {
  cambiarEstadoProducto,
  crearProducto,
  editarProducto,
  editarRapidoProducto,
  listarProductosAdmin,
  obtenerProductoAdmin,
} from "../controllers/admin.productos.controller.js";
import { guardarVariantes, obtenerVariantes } from "../controllers/admin.variantes.controller.js";
import { crearCategoria } from "../controllers/admin.categorias.controller.js";
import { guardarOfertas, verOfertasAdmin } from "../controllers/ofertas.controller.js";

const adminProductos = Router();

adminProductos.get("/productos", listarProductosAdmin);
adminProductos.get("/productos/:id", obtenerProductoAdmin);
adminProductos.post("/productos", crearProducto);
adminProductos.patch("/productos/:id", editarProducto);
adminProductos.patch(
  "/productos/:id/edicion-rapida",
  editarRapidoProducto,
);
adminProductos.patch("/productos/:id/estado", cambiarEstadoProducto);
adminProductos.get("/productos/:id/variantes", obtenerVariantes);
adminProductos.put("/productos/:id/variantes", guardarVariantes);
adminProductos.post("/categorias", crearCategoria);
adminProductos.get("/ofertas", verOfertasAdmin);
adminProductos.put("/ofertas", guardarOfertas);

export default adminProductos;
