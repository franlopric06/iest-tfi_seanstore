// Stock por color y talle (etapa 2). Cada producto tiene sus variantes en
// producto_variantes; productos.stock guarda la suma, para el catálogo y el
// cartel «Sin stock». Un producto que todavía no tiene variantes usa su stock
// general, como en la etapa 1.

// Clave de una variante: el talle vacío ('') es "sin talle".
export const claveVariante = (productoId, color, talle) => `${productoId}|${color ?? ""}|${talle ?? ""}`;

const SQL_VARIANTES = `
  SELECT producto_id, color, talle, stock
  FROM producto_variantes
  WHERE producto_id = ANY($1::int[])
  FOR UPDATE
`;

// Bloquea las variantes de los productos del pedido (FOR UPDATE: si dos
// personas compran a la vez, la segunda espera) y las devuelve en un Map.
export const leerVariantes = async (q, productoIds) => {
  const { rows } = await q(SQL_VARIANTES, [productoIds]);
  const variantes = new Map();
  const conVariantes = new Set();
  for (const fila of rows) {
    variantes.set(claveVariante(fila.producto_id, fila.color, fila.talle), fila.stock);
    conVariantes.add(fila.producto_id);
  }
  return { variantes, conVariantes };
};

// Mueve el stock de todos los ítems de un pedido. signo = 1 descuenta (venta
// confirmada) y signo = -1 devuelve (pedido cancelado).
const SQL_MOVER_VARIANTES = `
  UPDATE producto_variantes v
  SET stock = GREATEST(v.stock - $2 * i.cantidad, 0)
  FROM (SELECT producto_id, COALESCE(color, '') AS color, COALESCE(talle, '') AS talle,
               SUM(cantidad)::int AS cantidad
        FROM pedido_items WHERE pedido_id = $1 AND (NOT $3::boolean OR diseno_url IS NULL)
        GROUP BY producto_id, COALESCE(color, ''), COALESCE(talle, '')) i
  WHERE v.producto_id = i.producto_id AND v.color = i.color AND v.talle = i.talle
`;

const SQL_MOVER_PRODUCTOS = `
  UPDATE productos p
  SET vendidos = GREATEST(p.vendidos + $2 * i.cantidad, 0),
      stock = CASE
        WHEN EXISTS (SELECT 1 FROM producto_variantes v WHERE v.producto_id = p.id)
          THEN (SELECT COALESCE(SUM(v.stock), 0)::int FROM producto_variantes v WHERE v.producto_id = p.id)
        ELSE GREATEST(p.stock - $2 * i.cantidad, 0)
      END
  FROM (SELECT producto_id, SUM(cantidad)::int AS cantidad FROM pedido_items
        WHERE pedido_id = $1 AND (NOT $3::boolean OR diseno_url IS NULL) GROUP BY producto_id) i
  WHERE p.id = i.producto_id
`;

// soloSinDiseno: en una devolución solo vuelve a la venta lo que no lleva el
// diseño que subió el cliente (eso no se puede vender a otro).
export const moverStock = async (q, pedidoId, signo, soloSinDiseno = false) => {
  await q(SQL_MOVER_VARIANTES, [pedidoId, signo, soloSinDiseno]);
  await q(SQL_MOVER_PRODUCTOS, [pedidoId, signo, soloSinDiseno]);
};

export const descontarStock = (q, pedidoId) => moverStock(q, pedidoId, 1);
export const devolverStock = (q, pedidoId, soloSinDiseno = false) => moverStock(q, pedidoId, -1, soloSinDiseno);

// Deja productos.stock igual a la suma de sus variantes (después de editarlas).
export const SQL_SINCRONIZAR_STOCK = `
  UPDATE productos
  SET stock = (SELECT COALESCE(SUM(stock), 0)::int FROM producto_variantes WHERE producto_id = $1)
  WHERE id = $1
  RETURNING stock
`;
