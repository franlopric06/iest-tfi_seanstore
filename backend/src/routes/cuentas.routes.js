import { Router } from "express";
import requiereCliente from "../middleware/requiereCliente.js";
import { crearLimiteIngreso } from "../middleware/limiteIngreso.js";
import { crearLimitePorIp } from "../middleware/limitePorIp.js";
import {
  actualizar,
  ingresar,
  misPedidos,
  recuperar,
  registrar,
  restablecer,
  yo,
} from "../controllers/cuentas.controller.js";

// Cuentas de clientes (etapa 2). Las que crean cosas o prueban contraseñas
// tienen límite por IP.
const DIEZ_MINUTOS = 10 * 60 * 1000;

const cuentas = Router();

cuentas.post("/cuentas/registro", crearLimitePorIp({ maximo: 10, ventanaMs: DIEZ_MINUTOS }), registrar);
cuentas.post("/cuentas/ingresar", crearLimiteIngreso(), ingresar);
cuentas.post("/cuentas/recuperar", crearLimitePorIp({ maximo: 5, ventanaMs: DIEZ_MINUTOS }), recuperar);
cuentas.post("/cuentas/restablecer", crearLimitePorIp({ maximo: 10, ventanaMs: DIEZ_MINUTOS }), restablecer);
cuentas.get("/cuentas/yo", requiereCliente, yo);
cuentas.patch("/cuentas/yo", requiereCliente, actualizar);
cuentas.get("/cuentas/pedidos", requiereCliente, misPedidos);

export default cuentas;
