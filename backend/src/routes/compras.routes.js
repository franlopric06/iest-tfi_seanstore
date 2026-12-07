import { Router } from "express";
import subirDiseno from "../middleware/subirDiseno.js";
import { crearLimitePorIp } from "../middleware/limitePorIp.js";
import { subirDisenoCliente } from "../controllers/disenos.controller.js";
import { crear, seguimiento } from "../controllers/pedidos.controller.js";
import { procesar, webhook } from "../controllers/pagos.controller.js";
import { registrar } from "../controllers/arrepentimiento.controller.js";
import { clienteOpcional } from "../middleware/requiereCliente.js";
import { verPedidoParaPagar } from "../controllers/enlacePago.controller.js";

// Rutas públicas de la compra online (etapa 2). Las que escriben en la base o
// suben archivos tienen un límite por IP para frenar abusos.
const DIEZ_MINUTOS = 10 * 60 * 1000;

const compras = Router();

compras.post("/disenos", crearLimitePorIp({ maximo: 20, ventanaMs: DIEZ_MINUTOS }), subirDiseno, subirDisenoCliente);
compras.post("/pedidos", crearLimitePorIp({ maximo: 15, ventanaMs: DIEZ_MINUTOS }), clienteOpcional, crear);
compras.get("/pedidos/seguimiento", crearLimitePorIp({ maximo: 30, ventanaMs: DIEZ_MINUTOS }), seguimiento);
compras.get("/pedidos/pagar/:codigo", crearLimitePorIp({ maximo: 30, ventanaMs: DIEZ_MINUTOS }), verPedidoParaPagar);
compras.post("/pagos/procesar", crearLimitePorIp({ maximo: 10, ventanaMs: DIEZ_MINUTOS }), procesar);
compras.post("/pagos/webhook", webhook);
compras.post("/arrepentimiento", crearLimitePorIp({ maximo: 5, ventanaMs: DIEZ_MINUTOS }), registrar);

export default compras;
