import textosCompra from '../data/textosCompra.js'

// Revisa cada paso del checkout antes de avanzar. Es una ayuda para el
// cliente: el servidor vuelve a validar todo (10-SEGURIDAD.md).
const e = textosCompra.checkout.errores
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const validarDatos = ({ nombre, email, telefono }) => {
  const errores = {}
  if (String(nombre ?? '').trim().length < 2) errores.nombre = e.nombre
  if (!EMAIL.test(String(email ?? '').trim())) errores.email = e.email
  const digitos = String(telefono ?? '').replace(/\D/g, '')
  if (digitos.length < 6 || !/^[\d\s()+-]+$/.test(String(telefono ?? '').trim())) errores.telefono = e.telefono
  return errores
}

export const validarEntrega = ({ tipo, direccion }) =>
  tipo === 'envio' && String(direccion ?? '').trim().length < 5 ? { direccion: e.direccion } : {}
