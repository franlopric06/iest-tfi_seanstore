import textosCompra from '../data/textosCompra.js'

// Nombre de un estado del pedido. Si eligió pagar en el local y todavía no
// pagó, en vez de "Pendiente de pago" dice "Paga al retirar".
const nombreEstado = (estado, metodoPago) => {
  if (estado === 'pendiente_pago' && metodoPago === 'en_local') return textosCompra.estadoPagaAlRetirar
  return textosCompra.estados[estado] ?? estado
}

export default nombreEstado
