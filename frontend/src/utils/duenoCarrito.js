import { obtenerSesion } from './sesion.js'
import { leerSesionCliente } from './sesionCliente.js'

// De quién es el carrito guardado en este navegador: «admin», «cliente-<id>»
// o «invitado». Sirve para no mostrarle a nadie el carrito de otra persona.
// Solo se guarda el id del cliente, ningún dato personal.
const CLAVE = 'seanstore-carrito-dueno'

export const duenoActual = () => {
  if (obtenerSesion()) return 'admin'
  const id = leerSesionCliente()?.usuario?.id
  return id ? `cliente-${id}` : 'invitado'
}

// Se vacía cuando cambia de dueño, salvo que antes fuera un invitado que
// ahora ingresa a su cuenta (armó el carrito y después inició sesión para
// comprar). Si entra el administrador, se vacía siempre.
export const hayQueVaciar = (anterior, nuevo) => anterior !== nuevo && (anterior !== 'invitado' || nuevo === 'admin')

export const leerDueno = () => {
  try {
    return window.localStorage.getItem(CLAVE) ?? 'invitado'
  } catch {
    return 'invitado'
  }
}

export const guardarDueno = (dueno) => {
  try {
    window.localStorage.setItem(CLAVE, dueno)
  } catch {
    // Sin almacenamiento no hay carrito guardado que proteger.
  }
}
