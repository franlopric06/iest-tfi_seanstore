// Cuentas de fechas para el calendario del balance. Todo con textos
// "AAAA-MM-DD" y en mediodía UTC, así nunca cambia de día por la hora.

const UN_DIA = 86400000
const aFecha = (dia) => new Date(`${dia}T12:00:00Z`)
const aTexto = (fecha) => fecha.toISOString().slice(0, 10)

export const sumarDias = (dia, cantidad) => aTexto(new Date(aFecha(dia).getTime() + cantidad * UN_DIA))

// Primer día del mes que está "cantidad" meses antes o después.
export const sumarMeses = (dia, cantidad) => {
  const fecha = aFecha(dia)
  return aTexto(new Date(Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth() + cantidad, 1, 12)))
}

export const primeroDelMes = (dia) => `${dia.slice(0, 7)}-01`

// Las celdas del mes, con lugares vacíos (null) al principio para que el
// día 1 caiga en su día de la semana. La semana empieza el lunes.
export const celdasDelMes = (dia) => {
  const primero = aFecha(primeroDelMes(dia))
  const hueco = (primero.getUTCDay() + 6) % 7
  const cantidad = new Date(Date.UTC(primero.getUTCFullYear(), primero.getUTCMonth() + 1, 0, 12)).getUTCDate()
  const dias = Array.from({ length: cantidad }, (_, indice) => sumarDias(aTexto(primero), indice))
  return [...Array(hueco).fill(null), ...dias]
}

// Con dos días tocados en cualquier orden, devuelve el rango ordenado.
export const ordenarRango = (uno, otro) => (uno <= otro ? { desde: uno, hasta: otro } : { desde: otro, hasta: uno })
