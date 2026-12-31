import { moverStock } from "./stock.js";

// Qué le pasa al pedido cuando se acepta un pedido de arrepentimiento:
// - si ya lo tenía el cliente (enviado o entregado), pasa a "devuelto" y vuelve
//   a la venta solo lo que no lleva el diseño del cliente;
// - si todavía no se entregó, se cancela y vuelve todo el stock que se había
//   descontado (igual que al cancelar desde el panel);
// - si ya estaba cancelado o devuelto, no se toca.
// En cualquier caso deja de contar en el balance (solo cuenta lo cobrado).
const YA_LO_TIENE = ["enviado", "entregado"];
const DESCONTARON_STOCK = ["pagado", "en_produccion", "listo"];
const TERMINADOS = ["cancelado", "devuelto"];

export const resolverPedidoArrepentido = async (q, tramite) => {
  const { rows } = await q("SELECT * FROM pedidos WHERE codigo = $1 FOR UPDATE", [tramite.pedido_codigo]);
  const pedido = rows[0];
  if (!pedido || TERMINADOS.includes(pedido.estado)) return null;

  const nuevo = YA_LO_TIENE.includes(pedido.estado) ? "devuelto" : "cancelado";
  if (nuevo === "devuelto") await moverStock(q, pedido.id, -1, true);
  if (nuevo === "cancelado" && DESCONTARON_STOCK.includes(pedido.estado)) await moverStock(q, pedido.id, -1, false);

  const motivo = `Arrepentimiento ${tramite.codigo}: ${tramite.motivo}`.slice(0, 300);
  const { rows: actualizados } = await q(
    "UPDATE pedidos SET estado = $1, motivo_cancelacion = $2 WHERE id = $3 RETURNING *",
    [nuevo, motivo, pedido.id],
  );
  return actualizados[0];
};
