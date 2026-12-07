import textosCompra from '../data/textosCompra.js'

// Revisa cada paso del checkout antes de avanzar. Es una ayuda para el
// cliente: el servidor vuelve a validar todo (10-SEGURIDAD.md).
const e = textosCompra.checkout.errores
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const CODIGO_POSTAL = /^[A-Za-z]?\d{4}[A-Za-z]{0,3}$/

export const validarDatos = ({ nombre, email, telefono }) => {
  const errores = {}
  if (String(nombre ?? '').trim().length < 2) errores.nombre = e.nombre
  if (!EMAIL.test(String(email ?? '').trim())) errores.email = e.email
  const digitos = String(telefono ?? '').replace(/\D/g, '')
  if (digitos.length < 6 || !/^[\d\s()+-]+$/.test(String(telefono ?? '').trim())) errores.telefono = e.telefono
  return errores
}

export const validarEntrega = ({ tipo, direccion, provincia, localidad, codigoPostal }) => {
  if (tipo !== 'envio') return {}
  const errores = {}
  if (!provincia) errores.provincia = e.provincia
  if (String(localidad ?? '').trim().length < 2) errores.localidad = e.localidad
  if (!CODIGO_POSTAL.test(String(codigoPostal ?? '').trim())) errores.codigoPostal = e.codigoPostal
  if (String(direccion ?? '').trim().length < 5) errores.direccion = e.direccion
  return errores
}
