import { Router } from "express";
import { verOfertas } from "../controllers/ofertas.controller.js";

const ofertas = Router();

ofertas.get("/ofertas", verOfertas);

export default ofertas;
