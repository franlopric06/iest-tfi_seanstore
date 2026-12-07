// Guarda el código y el email del último pedido en la pestaña (sessionStorage)
// para que la página de resultado pueda mostrar el estado, también cuando el
// cliente vuelve de pagar en el sitio de Mercado Pago.
const CLAVE = 'seanstore-ultimo-pedido'

export const guardarUltimoPedido = (pedido) => {
  try {
    window.sessionStorage.setItem(CLAVE, JSON.stringify({ codigo: pedido.codigo, email: pedido.email }))
  } catch {
    // Sin almacenamiento: el cliente igual tiene el código en pantalla y por email.
  }
}

export const leerUltimoPedido = () => {
  try {
    const guardado = JSON.parse(window.sessionStorage.getItem(CLAVE) ?? 'null')
    return guardado && typeof guardado.codigo === 'string' ? guardado : null
  } catch {
    return null
  }
}
