import { consulta } from "../db/conexion.js";
import { cancelarVencidos } from "../services/vencidos.js";

// GET /api/admin/balance?desde=AAAA-MM-DD&hasta=AAAA-MM-DD (etapa 2, RF40).
// Cuenta como venta todo pedido cobrado (pagado o más adelante, no cancelado),
// por la fecha en que se cobró, en hora de Argentina.

const ZONA = "America/Argentina/Buenos_Aires";
// pagado_en: un pedido para pagar al retirar puede estar en producción o
// listo sin haberse cobrado todavía.
const COBRADOS = "p.estado IN ('pagado', 'en_produccion', 'listo', 'enviado', 'entregado') AND p.pagado_en IS NOT NULL";
const EN_RANGO = `(p.pagado_en AT TIME ZONE '${ZONA}')::date BETWEEN $1::date AND $2::date`;

const SQL_RESUMEN = `
  SELECT COUNT(*)::int AS pedidos,
         COALESCE(SUM(p.total), 0) AS ingresos,
         COALESCE(SUM(p.costo_envio), 0) AS envios,
         COALESCE(SUM((SELECT SUM(i.cantidad) FROM pedido_items i WHERE i.pedido_id = p.id)), 0)::int AS unidades,
         COALESCE(SUM((SELECT SUM((i.precio_lista - i.precio_unitario) * i.cantidad) FROM pedido_items i
                       WHERE i.pedido_id = p.id AND i.precio_lista IS NOT NULL)), 0) AS descuentos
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
  FROM pedidos p
  WHERE p.estado = 'pendiente_pago'
     OR (p.metodo_pago = 'en_local' AND p.pagado_en IS NULL AND p.estado IN ('en_produccion', 'listo'))
`;

const esFecha = (texto) => typeof texto === "string" && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto));

const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: ZONA });
const haceDias = (dias) =>
  new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toLocaleDateString("en-CA", { timeZone: ZONA });

// El período anterior tiene la misma cantidad de días y termina el día antes
// de "desde". Sirve para el mensaje "vendiste X% más que antes".
const UN_DIA = 24 * 60 * 60 * 1000;
const aFecha = (texto) => new Date(`${texto}T12:00:00Z`);
const aTexto = (fecha) => fecha.toISOString().slice(0, 10);
export const periodoAnterior = (desde, hasta) => {
  const dias = Math.round((aFecha(hasta) - aFecha(desde)) / UN_DIA) + 1;
  const fin = new Date(aFecha(desde).getTime() - UN_DIA);
  return [aTexto(new Date(fin.getTime() - (dias - 1) * UN_DIA)), aTexto(fin)];
};

const numeros = (fila, campos) => ({
  ...fila,
  ...Object.fromEntries(campos.map((campo) => [campo, Number(fila[campo])])),
});

export const balance = async (req, res, next) => {
  try {
    await cancelarVencidos();
    const desde = req.query.desde ?? haceDias(29);
    const hasta = req.query.hasta ?? hoy();
    if (!esFecha(desde) || !esFecha(hasta) || desde > hasta) {
      res.status(400).json({ error: "Revisá las fechas." });
      return;
    }
    const rango = [desde, hasta];
    const anterior = periodoAnterior(desde, hasta);
    const [resumen, porDia, porMedio, productos, pendientes, resumenAntes, porDiaAntes] = await Promise.all([
      consulta(SQL_RESUMEN, rango),
      consulta(SQL_POR_DIA, rango),
      consulta(SQL_POR_MEDIO, rango),
      consulta(SQL_PRODUCTOS, rango),
      consulta(SQL_PENDIENTES),
      consulta(SQL_RESUMEN, anterior),
      consulta(SQL_POR_DIA, anterior),
    ]);
    const totales = numeros(resumen.rows[0], ["ingresos", "envios", "descuentos"]);
    res.json({
      desde,
      hasta,
      ...totales,
      ticket_promedio: totales.pedidos ? Math.round((totales.ingresos / totales.pedidos) * 100) / 100 : 0,
      por_dia: porDia.rows.map((fila) => numeros(fila, ["ingresos"])),
      por_medio: porMedio.rows.map((fila) => numeros(fila, ["ingresos"])),
      productos: productos.rows.map((fila) => numeros(fila, ["ingresos"])),
      pendientes: numeros(pendientes.rows[0], ["importe"]),
      anterior: {
        desde: anterior[0],
        hasta: anterior[1],
        pedidos: resumenAntes.rows[0].pedidos,
        ingresos: Number(resumenAntes.rows[0].ingresos),
        por_dia: porDiaAntes.rows.map((fila) => numeros(fila, ["ingresos"])),
      },
    });
  } catch (error) {
    next(error);
  }
};
