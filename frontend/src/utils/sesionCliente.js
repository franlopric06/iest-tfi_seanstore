// Sesión de los clientes con cuenta (etapa 2). Se guarda en localStorage para
// que no tengan que ingresar cada vez (la del panel va en sessionStorage). El
// token vence a los 30 días; el servidor lo revisa en cada pedido.

const CLAVE = 'seanstore-cliente'
export const EVENTO_CLIENTE = 'sesion-cliente-cambiada'

const vencido = (token) => {
  try {
    const segmento = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const carga = JSON.parse(atob(segmento.padEnd(Math.ceil(segmento.length / 4) * 4, '=')))
    return typeof carga.exp === 'number' && Date.now() >= carga.exp * 1000
  } catch {
    return true
  }
}

const avisar = () => window.dispatchEvent(new Event(EVENTO_CLIENTE))

export const leerSesionCliente = () => {
  try {
    const guardada = JSON.parse(window.localStorage.getItem(CLAVE) ?? 'null')
    if (!guardada?.token || !guardada?.usuario || vencido(guardada.token)) return null
    return guardada
  } catch {
    return null
  }
}

export const guardarSesionCliente = ({ token, usuario }) => {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify({ token, usuario }))
  } catch {
    // Sin almacenamiento la sesión dura lo que la pestaña.
  }
  avisar()
}

export const actualizarUsuarioCliente = (usuario) => {
  const actual = leerSesionCliente()
  if (actual) guardarSesionCliente({ ...actual, usuario })
}

export const borrarSesionCliente = () => {
  try {
    window.localStorage.removeItem(CLAVE)
  } catch {
    // Nada que borrar.
  }
  avisar()
}

export const encabezadoCliente = () => {
  const sesion = leerSesionCliente()
  return sesion ? { Authorization: `Bearer ${sesion.token}` } : {}
}
