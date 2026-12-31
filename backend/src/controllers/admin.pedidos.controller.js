import { consulta } from "../db/conexion.js";
import { cambiarEstado, ErrorPedido, SIGUIENTES_ESTADOS, siguientesEstados } from "../services/pedidos.js";
import { cancelarVencidos } from "../services/vencidos.js";

// Pedidos en el panel (RF36): lista con filtro por estado y por fecha, detalle con los
// diseños para descargar y cambio de estado (que manda el email).

const ESTADOS = Object.keys(SIGUIENTES_ESTADOS);
const esId = (id) => /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));

// Arriba los que hay que producir: pagados primero, después en producción, etc.
const SQL_LISTAR = `
  SELECT p.id, p.codigo, p.nombre_cliente, p.email, p.telefono, p.tipo_entrega,
         p.metodo_pago, p.total, p.estado, p.creado_en, p.origen, p.medio_pago_manual,
         (SELECT COALESCE(SUM(i.cantidad), 0)::int FROM pedido_items i WHERE i.pedido_id = p.id) AS unidades,
         (SELECT COALESCE(SUM((i.precio_lista - i.precio_unitario) * i.cantidad), 0) FROM pedido_items i
          WHERE i.pedido_id = p.id AND i.precio_lista IS NOT NULL) AS descuento
  FROM pedidos p
  WHERE ($1::text IS NULL OR p.estado = $1)
    AND ($2::date IS NULL OR (p.creado_en AT TIME ZONE 'America/Argentina/Buenos_Aires')::date >= $2::date)
    AND ($3::date IS NULL OR (p.creado_en AT TIME ZONE 'America/Argentina/Buenos_Aires')::date <= $3::date)
  ORDER BY CASE p.estado
      WHEN 'pagado' THEN 1 WHEN 'en_produccion' THEN 2 WHEN 'listo' THEN 3
      WHEN 'pendiente_pago' THEN 4 WHEN 'enviado' THEN 5 ELSE 6 END,
    p.creado_en DESC
  LIMIT 200
`;

const esFecha = (texto) => /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto));

export const listar = async (req, res, next) => {
  try {
    await cancelarVencidos();
    const estado = req.query.estado || null;
    const desde = req.query.desde || null;
    const hasta = req.query.hasta || null;
    if (estado && !ESTADOS.includes(estado)) {
      res.status(400).json({ error: "Estado inválido." });
      return;
    }
    if ((desde && !esFecha(desde)) || (hasta && !esFecha(hasta)) || (desde && hasta && desde > hasta)) {
      res.status(400).json({ error: "Revisá las fechas." });
      return;
    }
    const { rows } = await consulta(SQL_LISTAR, [estado, desde, hasta]);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

const SQL_DETALLE = `
  SELECT p.*,
    (SELECT COALESCE(json_agg(json_build_object(
        'id', i.id, 'nombre', i.nombre_producto, 'cantidad', i.cantidad, 'talle', i.talle,
        'color', i.color, 'diseno_url', i.diseno_url, 'nota', i.nota,
        'precio_unitario', i.precio_unitario, 'precio_lista', i.precio_lista, 'descuento', i.descuento,
        'foto_producto', (SELECT f.url FROM producto_fotos f
                          WHERE f.producto_id = i.producto_id ORDER BY f.orden LIMIT 1)) ORDER BY i.id), '[]'::json)
     FROM pedido_items i WHERE i.pedido_id = p.id) AS items,
    (SELECT COALESCE(SUM((i.precio_lista - i.precio_unitario) * i.cantidad), 0) FROM pedido_items i
     WHERE i.pedido_id = p.id AND i.precio_lista IS NOT NULL) AS descuento
  FROM pedidos p WHERE p.id = $1
`;

const conSiguientes = (pedido) => ({
  ...pedido,
  siguientes_estados: siguientesEstados(pedido).filter(
    (estado) => estado !== "enviado" || pedido.tipo_entrega === "envio",
  ),
});

export const detalle = async (req, res, next) => {
  try {
    await cancelarVencidos();
    if (!esId(req.params.id)) {
      res.status(400).json({ error: "Pedido inválido." });
      return;
    }
    const { rows } = await consulta(SQL_DETALLE, [Number(req.params.id)]);
    if (rows.length === 0) {
      res.status(404).json({ error: "No encontramos ese pedido." });
      return;
    }
    res.json(conSiguientes(rows[0]));
  } catch (error) {
    next(error);
  }
};

export const actualizarEstado = async (req, res, next) => {
  try {
    const { estado, motivo } = req.body ?? {};
    if (!esId(req.params.id) || !ESTADOS.includes(estado)) {
      res.status(400).json({ error: "Datos inválidos." });
      return;
    }
    const { pedido } = await cambiarEstado(Number(req.params.id), estado, { motivo });
    res.json(conSiguientes(pedido));
  } catch (error) {
    if (error instanceof ErrorPedido) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    next(error);
  }
};
