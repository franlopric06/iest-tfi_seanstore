import { consulta, transaccion } from "../db/conexion.js";
import { validarArrepentimiento } from "../validaciones/arrepentimiento.js";
import { codigoArrepentimiento } from "../utils/codigos.js";
import { emailArrepentimiento, emailCambioEstado } from "../services/plantillasEmail.js";
import { resolverPedidoArrepentido } from "../services/devoluciones.js";
import { enviarEmail } from "../services/email.js";

// POST /api/arrepentimiento (RF33): registra el pedido de arrepentimiento,
// devuelve el código de trámite y lo manda por email.
export const registrar = async (req, res, next) => {
  try {
    const { datos, error } = validarArrepentimiento(req.body);
    if (error) {
      res.status(400).json({ error });
      return;
    }

    const tramite = await transaccion(async (q) => {
      const { rows } = await q("SELECT nextval(pg_get_serial_sequence('arrepentimientos', 'id')) AS id");
      const id = Number(rows[0].id);
      const { rows: guardados } = await q(
        `INSERT INTO arrepentimientos (id, codigo, pedido_codigo, nombre, email, motivo)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [id, codigoArrepentimiento(id), datos.pedido_codigo, datos.nombre, datos.email, datos.motivo],
      );
      return guardados[0];
    });

    const { asunto, html } = emailArrepentimiento(tramite);
    await enviarEmail({ para: tramite.email, nombre: tramite.nombre, asunto, html });

    res.status(201).json({ codigo: tramite.codigo });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/arrepentimientos: los pendientes primero.
export const listarAdmin = async (_req, res, next) => {
  try {
    const { rows } = await consulta(
      `SELECT a.*, p.id AS pedido_id, p.estado AS pedido_estado
       FROM arrepentimientos a
       LEFT JOIN pedidos p ON p.codigo = a.pedido_codigo
       ORDER BY (a.estado = 'pendiente') DESC, a.creado_en DESC`,
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/arrepentimientos/:id/estado
// Al aceptarlo, el pedido pasa a "devuelto" (o se cancela si no se entregó),
// vuelve el stock y se le avisa al cliente por email (ver devoluciones.js).
export const cambiarEstadoAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body ?? {};
    if (!/^[1-9]\d*$/.test(id) || !["pendiente", "aceptado", "rechazado"].includes(estado)) {
      res.status(400).json({ error: "Datos inválidos." });
      return;
    }
    const resultado = await transaccion(async (q) => {
      const { rows: previos } = await q("SELECT * FROM arrepentimientos WHERE id = $1 FOR UPDATE", [Number(id)]);
      if (previos.length === 0) return null;
      const { rows } = await q("UPDATE arrepentimientos SET estado = $1 WHERE id = $2 RETURNING *", [estado, Number(id)]);
      const recienAceptado = estado === "aceptado" && previos[0].estado !== "aceptado";
      const pedido = recienAceptado ? await resolverPedidoArrepentido(q, rows[0]) : null;
      return { tramite: rows[0], pedido };
    });
    if (!resultado) {
      res.status(404).json({ error: "No encontramos ese pedido de arrepentimiento." });
      return;
    }
    const { tramite, pedido } = resultado;
    if (pedido) {
      const { asunto, html } = emailCambioEstado(pedido, pedido.estado);
      await enviarEmail({ para: pedido.email, nombre: pedido.nombre_cliente, asunto, html });
    }
    res.json(pedido ? { ...tramite, pedido_id: pedido.id, pedido_estado: pedido.estado } : tramite);
  } catch (error) {
    next(error);
  }
};
