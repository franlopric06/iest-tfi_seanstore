import { pedir } from './api.js'
import { guardarSesion } from '../utils/sesion.js'
import {
  actualizarUsuarioCliente,
  borrarSesionCliente,
  encabezadoCliente,
  guardarSesionCliente,
} from '../utils/sesionCliente.js'

// Cuentas de clientes, reseñas y pago por enlace (etapa 2).

const json = (metodo, datos, conSesion = false) => ({
  method: metodo,
  headers: { 'Content-Type': 'application/json', ...(conSesion ? encabezadoCliente() : {}) },
  body: JSON.stringify(datos),
})

// Si el servidor dice que la sesión no vale (vencida o borrada), se cierra.
const conCliente = async (ruta, opciones = {}) => {
  try {
    return await pedir(ruta, { ...opciones, headers: { ...opciones.headers, ...encabezadoCliente() } })
  } catch (error) {
    if (error.status === 401) borrarSesionCliente()
    throw error
  }
}

const entrar = (resultado) => {
  guardarSesionCliente(resultado)
  return resultado.usuario
}

// El "Ingresar" común también reconoce al negocio: con los datos del panel,
// el servidor devuelve la sesión del panel en vez de la de cliente.
const entrarComoCualquiera = (resultado) => {
  if (resultado.rol === 'admin') {
    guardarSesion(resultado.token)
    return { admin: true }
  }
  return entrar(resultado)
}

export const crearCuenta = (datos) => pedir('/api/cuentas/registro', json('POST', datos)).then(entrar)

export const ingresarCliente = (email, contrasena) =>
  pedir('/api/cuentas/ingresar', json('POST', { email, contrasena })).then(entrarComoCualquiera)

export const pedirRecuperacion = (email) => pedir('/api/cuentas/recuperar', json('POST', { email }))

export const restablecerContrasena = (token, contrasena) =>
  pedir('/api/cuentas/restablecer', json('POST', { token, contrasena })).then(entrar)

export const obtenerMisPedidos = () => conCliente('/api/cuentas/pedidos')

export const actualizarMisDatos = async (datos) => {
  const usuario = await conCliente('/api/cuentas/yo', json('PATCH', datos))
  actualizarUsuarioCliente(usuario)
  return usuario
}

// Reseñas
export const obtenerResenas = (slug) => pedir(`/api/productos/${encodeURIComponent(slug)}/resenas`)

export const obtenerEstadoResena = (slug) => conCliente(`/api/productos/${encodeURIComponent(slug)}/resenas/estado`)

export const publicarResena = (slug, datos) =>
  conCliente(`/api/productos/${encodeURIComponent(slug)}/resenas`, json('POST', datos))

// Pedido para pagar desde el enlace que manda el negocio.
export const obtenerPedidoParaPagar = (codigo, token) =>
  pedir(`/api/pedidos/pagar/${encodeURIComponent(codigo)}?t=${encodeURIComponent(token)}`)

// Zonas de envío del checkout.
export const obtenerZonasEnvio = () => pedir('/api/envios/zonas')
