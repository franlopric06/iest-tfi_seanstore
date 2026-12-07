import { pedir, pedirAdmin } from './api.js'

// Pedidos a la API de la compra online (etapa 2).

const enviarJSON = (ruta, datos) =>
  pedir(ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })

// El diseño va como FormData: el navegador arma solo el Content-Type.
export const subirDiseno = (archivo) => {
  const datos = new FormData()
  datos.append('diseno', archivo)
  return pedir('/api/disenos', { method: 'POST', body: datos })
}

export const crearPedido = (pedido) => enviarJSON('/api/pedidos', pedido)

export const procesarPago = (codigo, email, formulario) =>
  enviarJSON('/api/pagos/procesar', { codigo, email, formulario })

export const seguirPedido = (codigo, email) => {
  const parametros = new URLSearchParams({ codigo, email })
  return pedir(`/api/pedidos/seguimiento?${parametros}`)
}

export const pedirArrepentimiento = (datos) => enviarJSON('/api/arrepentimiento', datos)

// Panel (requieren sesión de administrador).
export const obtenerPedidosAdmin = (estado) =>
  pedirAdmin(`/api/admin/pedidos${estado ? `?estado=${encodeURIComponent(estado)}` : ''}`)

export const obtenerPedidoAdmin = (id) => pedirAdmin(`/api/admin/pedidos/${encodeURIComponent(id)}`)

const patchAdmin = (ruta, datos) =>
  pedirAdmin(ruta, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })

export const cambiarEstadoPedido = (id, estado) =>
  patchAdmin(`/api/admin/pedidos/${encodeURIComponent(id)}/estado`, { estado })

export const obtenerArrepentimientosAdmin = () => pedirAdmin('/api/admin/arrepentimientos')

export const cambiarEstadoArrepentimiento = (id, estado) =>
  patchAdmin(`/api/admin/arrepentimientos/${encodeURIComponent(id)}/estado`, { estado })
