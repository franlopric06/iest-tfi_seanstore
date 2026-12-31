import { consulta } from "../db/conexion.js";

// Pedidos de la tienda con Mercado Pago que quedaron sin pagar (el cliente
// abandonó o le falló la tarjeta): a las 48 horas se cancelan solos para que
// no se junten en el panel. No descontaron stock, así que no hay que devolver
// nada. No toca los pedidos a medida (el link de pago puede tardar más) ni
// los de pagar en el local (se cobran cuando el cliente pasa).
export const MOTIVO_VENCIDO = "Se canceló solo: no se pagó en 48 horas.";

const SQL_VENCIDOS = `
  UPDATE pedidos SET estado = 'cancelado', motivo_cancelacion = $1
  WHERE estado = 'pendiente_pago' AND metodo_pago = 'mercadopago' AND origen <> 'a_medida'
    AND creado_en < NOW() - INTERVAL '48 hours'`;

// Se llama al abrir Pedidos, el detalle y el Balance. Si falla, no frena la
// pantalla: se vuelve a intentar la próxima vez.
export const cancelarVencidos = async () => {
  try {
    await consulta(SQL_VENCIDOS, [MOTIVO_VENCIDO]);
  } catch (error) {
    console.error("No se pudieron cancelar los pedidos vencidos:", error.message);
  }
};
