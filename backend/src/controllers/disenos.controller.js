import { almacenamientoConfigurado, subirFoto } from "../services/almacenamiento.js";
import { validarDiseno } from "../validaciones/diseno.js";

// POST /api/disenos (RF06): guarda la imagen del cliente en Vercel Blob y
// devuelve su dirección, que después viaja en el pedido.
export const subirDisenoCliente = async (req, res, next) => {
  try {
    if (!almacenamientoConfigurado()) {
      res.status(503).json({ error: "Por ahora no podemos recibir diseños. Escribinos por WhatsApp." });
      return;
    }
    const { tipo, error } = validarDiseno(req.file);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    const url = await subirFoto("disenos", req.file.buffer, tipo);
    res.status(201).json({ url });
  } catch (error) {
    next(error);
  }
};
