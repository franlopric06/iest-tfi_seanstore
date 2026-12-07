import textosCuenta from '../data/textosCuenta.js'

// Ayuda para el cliente antes de enviar; el servidor vuelve a validar todo.
const e = textosCuenta.acceso.errores
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const contrasenaValida = (contrasena) => Array.from(String(contrasena ?? '')).length >= 8

export const validarAcceso = ({ modo, nombre, email, contrasena, repetir }) => {
  const errores = {}
  if (modo === 'crear' && String(nombre ?? '').trim().length < 2) errores.nombre = e.nombre
  if (!EMAIL.test(String(email ?? '').trim())) errores.email = e.email
  if (modo === 'crear') {
    if (!contrasenaValida(contrasena)) errores.contrasena = e.contrasena
    else if (contrasena !== repetir) errores.repetir = e.distintas
  } else if (!contrasena) {
    errores.contrasena = e.contrasena
  }
  return errores
}

export const mensajeErrorAcceso = (error) => {
  if (error?.status === 401) return e.credenciales
  if (error?.status === 429) return e.limite
  if (error?.status === 400 || error?.status === 409) return error.message
  return e.conexion
}
