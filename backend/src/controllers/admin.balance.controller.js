import { consulta } from "../db/conexion.js";

// GET /api/admin/balance?desde=AAAA-MM-DD&hasta=AAAA-MM-DD (etapa 2, RF40).
// Cuenta como venta todo pedido cobrado (pagado o más adelante, no cancelado),
// por la fecha en que se cobró, en hora de Argentina.

const ZONA = "America/Argentina/Buenos_Aires";
const COBRADOS = "p.estado IN ('pagado', 'en_produccion', 'listo', 'enviado', 'entregado')";
const EN_RANGO = `(p.pagado_en AT TIME ZONE '${ZONA}')::date BETWEEN $1::date AND $2::date`;

const SQL_RESUMEN = `
  SELECT COUNT(*)::int AS pedidos,
         COALESCE(SUM(p.total), 0) AS ingresos,
         COALESCE(SUM(p.costo_envio), 0) AS envios,
         COALESCE(SUM((SELECT SUM(i.cantidad) FROM pedido_items i WHERE i.pedido_id = p.id)), 0)::int AS unidades
  FROM pedidos p WHERE ${COBRADOS} AND ${EN_RANGO}
`;

const SQL_POR_DIA = `
  SELECT to_char((p.pagado_en AT TIME ZONE '${ZONA}')::date, 'YYYY-MM-DD') AS dia,
         COUNT(*)::int AS pedidos, SUM(p.total) AS ingresos
  FROM pedidos p WHERE ${COBRADOS} AND ${EN_RANGO}
  GROUP BY 1 ORDER BY 1
`;

const SQL_POR_MEDIO = `
  SELECT COALESCE(p.medio_pago_manual, p.metodo_pago) AS medio, p.metodo_pago,
         COUNT(*)::int AS pedidos, SUM(p.total) AS ingresos
  FROM pedidos p WHERE ${COBRADOS} AND ${EN_RANGO}
  GROUP BY 1, 2 ORDER BY ingresos DESC
`;

const SQL_PRODUCTOS = `
  SELECT i.producto_id, MAX(i.nombre_producto) AS nombre,
         SUM(i.cantidad)::int AS unidades, SUM(i.cantidad * i.precio_unitario) AS ingresos
  FROM pedido_items i JOIN pedidos p ON p.id = i.pedido_id
  WHERE ${COBRADOS} AND ${EN_RANGO}
  GROUP BY i.producto_id ORDER BY ingresos DESC LIMIT 10
`;

const SQL_PENDIENTES = `
  SELECT COUNT(*)::int AS pedidos, COALESCE(SUM(p.total), 0) AS importe
  FROM pedidos p WHERE p.estado = 'pendiente_pago'
`;

const esFecha = (texto) => typeof texto === "string" && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto));

const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: ZONA });
const haceDias = (dias) =>
  new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toLocaleDateString("en-CA", { timeZone: ZONA });

const numeros = (fila, campos) => ({
  ...fila,
  ...Object.fromEntries(campos.map((campo) => [campo, Number(fila[campo])])),
});

export const balance = async (req, res, next) => {
  try {
    const desde = req.query.desde ?? haceDias(29);
    const hasta = req.query.hasta ?? hoy();
    if (!esFecha(desde) || !esFecha(hasta) || desde > hasta) {
      res.status(400).json({ error: "Revisá las fechas." });
      return;
    }
    const rango = [desde, hasta];
    const [resumen, porDia, porMedio, productos, pendientes] = await Promise.all([
      consulta(SQL_RESUMEN, rango),
      consulta(SQL_POR_DIA, rango),
      consulta(SQL_POR_MEDIO, rango),
      consulta(SQL_PRODUCTOS, rango),
      consulta(SQL_PENDIENTES),
    ]);
    const totales = numeros(resumen.rows[0], ["ingresos", "envios"]);
    res.json({
      desde,
      hasta,
      ...totales,
      ticket_promedio: totales.pedidos ? Math.round((totales.ingresos / totales.pedidos) * 100) / 100 : 0,
      por_dia: porDia.rows.map((fila) => numeros(fila, ["ingresos"])),
      por_medio: porMedio.rows.map((fila) => numeros(fila, ["ingresos"])),
      productos: productos.rows.map((fila) => numeros(fila, ["ingresos"])),
      pendientes: numeros(pendientes.rows[0], ["importe"]),
    });
  } catch (error) {
    next(error);
  }
};
