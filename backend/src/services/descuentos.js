import { consulta } from "../db/conexion.js";

// Los descuentos con fecha de fin vencida vuelven solos al precio normal.
// La fecha es inclusiva: un descuento «hasta el 6/1» vale todo el 6 de enero
// (hora de Argentina). Se llama antes de mostrar el catálogo, las ofertas y
// el panel, y antes de armar un pedido, así nunca se cobra un descuento vencido.
const SQL_VENCER = `
  UPDATE productos
  SET precio = precio_anterior, precio_anterior = NULL, descuento = 0, descuento_hasta = NULL
  WHERE descuento > 0 AND precio_anterior IS NOT NULL
    AND descuento_hasta < (NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date`;

export const vencerDescuentos = async (q = consulta) => {
  try {
    await q(SQL_VENCER);
  } catch (error) {
    // Sin la migración todavía (o un corte): no frena la tienda.
    console.error("No se pudieron revisar los descuentos vencidos:", error.message);
  }
};
