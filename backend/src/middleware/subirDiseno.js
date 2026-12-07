import multer from "multer";
import { TAMANO_MAXIMO_DISENO } from "../validaciones/diseno.js";

// Recibe el diseño del cliente en el campo "diseno" y lo deja en memoria
// (en Vercel no se puede escribir en disco). Es parecido a subirImagen, pero
// con el tamaño de los diseños y sin pedir sesión: lo usa cualquier cliente.
const recibir = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: TAMANO_MAXIMO_DISENO, files: 1, fields: 2 },
}).single("diseno");

const subirDiseno = (req, res, next) => {
  recibir(req, res, (error) => {
    if (!error) {
      next();
      return;
    }
    if (error.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({ error: "Tu diseño pesa más de 4 MB." });
      return;
    }
    res.status(400).json({ error: "No pudimos leer el archivo de tu diseño." });
  });
};

export default subirDiseno;
