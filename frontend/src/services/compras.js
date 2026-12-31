import { pedir, pedirAdmin } from './api.js'
import { encabezadoCliente } from '../utils/sesionCliente.js'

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

// Con la sesión de cliente iniciada, el pedido queda en "Mis pedidos".
export const crearPedido = (pedido) =>
  pedir('/api/pedidos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...encabezadoCliente() },
    body: JSON.stringify(pedido),
  })

export const procesarPago = (codigo, email, formulario) =>
  enviarJSON('/api/pagos/procesar', { codigo, email, formulario })

export const seguirPedido = (codigo, email) => {
  const parametros = new URLSearchParams({ codigo, email })
  return pedir(`/api/pedidos/seguimiento?${parametros}`)
}

export const pedirArrepentimiento = (datos) => enviarJSON('/api/arrepentimiento', datos)

// Panel (requieren sesión de administrador).
// Filtros opcionales: estado y fechas de creación (AAAA-MM-DD).
export const obtenerPedidosAdmin = (estado, desde, hasta) => {
  const filtros = new URLSearchParams(Object.entries({ estado, desde, hasta }).filter(([, valor]) => valor))
  return pedirAdmin(`/api/admin/pedidos${filtros.size ? `?${filtros}` : ''}`)
}

export const obtenerPedidoAdmin = (id) => pedirAdmin(`/api/admin/pedidos/${encodeURIComponent(id)}`)

const patchAdmin = (ruta, datos) =>
  pedirAdmin(ruta, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })

// motivo: obligatorio para cancelar (lo ve el cliente en el email).
export const cambiarEstadoPedido = (id, estado, motivo) =>
  patchAdmin(`/api/admin/pedidos/${encodeURIComponent(id)}/estado`, motivo ? { estado, motivo } : { estado })

export const obtenerArrepentimientosAdmin = () => pedirAdmin('/api/admin/arrepentimientos')

export const cambiarEstadoArrepentimiento = (id, estado) =>
  patchAdmin(`/api/admin/arrepentimientos/${encodeURIComponent(id)}/estado`, { estado })

const postAdmin = (ruta, datos) =>
  pedirAdmin(ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })

// Etapa 2, tanda del 07/12: pedidos a medida, pagos por fuera, seguimiento,
// clientes, envíos, reseñas y balance.
export const crearPedidoMedida = (datos) => postAdmin('/api/admin/pedidos/a-medida', datos)

export const obtenerEnlacePago = (id, enviarEmail = false) =>
  postAdmin(`/api/admin/pedidos/${encodeURIComponent(id)}/enlace`, { enviar_email: enviarEmail })

export const registrarPagoManual = (id, medio) =>
  postAdmin(`/api/admin/pedidos/${encodeURIComponent(id)}/pago-manual`, { medio })

export const guardarNumeroSeguimiento = (id, numero) =>
  patchAdmin(`/api/admin/pedidos/${encodeURIComponent(id)}/seguimiento`, { numero })

export const obtenerClientesAdmin = () => pedirAdmin('/api/admin/clientes')

export const obtenerZonasAdmin = () => pedirAdmin('/api/admin/envios')

export const guardarZonasAdmin = (zonas) =>
  pedirAdmin('/api/admin/envios', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zonas }),
  })

export const obtenerResenasAdmin = () => pedirAdmin('/api/admin/resenas')

export const cambiarEstadoResena = (id, estado) =>
  patchAdmin(`/api/admin/resenas/${encodeURIComponent(id)}/estado`, { estado })

export const obtenerBalance = (desde, hasta) =>
  pedirAdmin(`/api/admin/balance?${new URLSearchParams({ desde, hasta })}`)
