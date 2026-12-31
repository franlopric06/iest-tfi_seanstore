// Orden de los pasos de un pedido. Pagar al retirar se produce y se avisa que
// está listo antes de cobrarlo; con Mercado Pago primero se paga.
const pasosPedido = (tipoEntrega, metodoPago) => {
  if (metodoPago === 'en_local') return ['pendiente_pago', 'en_produccion', 'listo', 'pagado', 'entregado']
  if (tipoEntrega === 'envio') return ['pendiente_pago', 'pagado', 'en_produccion', 'listo', 'enviado', 'entregado']
  return ['pendiente_pago', 'pagado', 'en_produccion', 'listo', 'entregado']
}

export default pasosPedido
