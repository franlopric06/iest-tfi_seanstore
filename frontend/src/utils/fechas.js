// Fechas en formato argentino (día/mes/año), en hora de Argentina.
const OPCIONES = { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Argentina/Buenos_Aires' }

export const formatearFecha = (valor) => {
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? '' : fecha.toLocaleDateString('es-AR', OPCIONES)
}
