// Fechas y armado de datos para el balance del panel (funciones puras).

const ZONA = 'America/Argentina/Buenos_Aires'

// "AAAA-MM-DD" del día de hoy (o de hace N días) en hora de Argentina.
export const diaArgentina = (haceDias = 0, ahora = Date.now()) =>
  new Date(ahora - haceDias * 86400000).toLocaleDateString('en-CA', { timeZone: ZONA })

export const rangoRapido = (clave, ahora = Date.now()) => {
  const hasta = diaArgentina(0, ahora)
  if (clave === 'hoy') return { desde: hasta, hasta }
  if (clave === 'semana') return { desde: diaArgentina(6, ahora), hasta }
  if (clave === 'anio') return { desde: `${hasta.slice(0, 4)}-01-01`, hasta }
  return { desde: diaArgentina(29, ahora), hasta }
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const UN_DIA = 86400000
const corta = (dia) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`
const nombreMes = (clave) => `${MESES[Number(clave.slice(5, 7)) - 1]} ${clave.slice(2, 4)}`

// Cómo se agrupan los puntos según la cantidad de días, para que el gráfico
// se lea limpio: por día hasta 14, por semana hasta 120 y por mes más allá.
export const agrupacion = (dias) => (dias <= 14 ? 'dia' : dias <= 120 ? 'semana' : 'mes')

// Las semanas se cuentan desde el último día hacia atrás, así el punto más
// nuevo siempre es una semana entera. Si la semana más vieja queda con menos
// de 4 días, se suma a la siguiente para que no aparezca un pozo falso.
const semanaDe = (indice, dias) => {
  const desdeElFinal = Math.floor((dias - 1 - indice) / 7)
  const cantidadSemanas = Math.ceil(dias / 7)
  const sobrante = dias % 7
  const ultimaCorta = sobrante > 0 && sobrante < 4 && cantidadSemanas > 1
  return ultimaCorta && desdeElFinal === cantidadSemanas - 1 ? -(cantidadSemanas - 2) : -desdeElFinal
}

// Arma los puntos del gráfico: "a" es lo vendido en el período elegido y "b"
// lo vendido en el período anterior, alineado día por día. Los días sin
// ventas cuentan como 0.
export const serieComparada = (porDia, porDiaAnterior, desde, hasta, desdeAnterior) => {
  const valores = new Map(porDia.map((fila) => [fila.dia, fila.ingresos]))
  const valoresAntes = new Map((porDiaAnterior ?? []).map((fila) => [fila.dia, fila.ingresos]))
  const inicio = new Date(`${desde}T12:00:00Z`).getTime()
  const inicioAntes = new Date(`${desdeAnterior ?? desde}T12:00:00Z`).getTime()
  const dias = Math.round((new Date(`${hasta}T12:00:00Z`).getTime() - inicio) / UN_DIA) + 1
  const por = agrupacion(dias)
  const grupos = new Map()
  for (let i = 0; i < dias; i += 1) {
    const dia = new Date(inicio + i * UN_DIA).toISOString().slice(0, 10)
    const diaAntes = new Date(inicioAntes + i * UN_DIA).toISOString().slice(0, 10)
    const clave = por === 'mes' ? dia.slice(0, 7) : por === 'semana' ? semanaDe(i, dias) : dia
    const grupo = grupos.get(clave) ?? { primero: dia, ultimo: dia, a: 0, b: 0 }
    grupo.ultimo = dia
    grupo.a += valores.get(dia) ?? 0
    grupo.b += valoresAntes.get(diaAntes) ?? 0
    grupos.set(clave, grupo)
  }
  const puntos = [...grupos.values()].map((grupo) => {
    if (por === 'mes') return { ...grupo, etiqueta: nombreMes(grupo.primero), largo: nombreMes(grupo.primero) }
    if (por === 'semana') {
      return { ...grupo, etiqueta: corta(grupo.primero), largo: `semana del ${corta(grupo.primero)} al ${corta(grupo.ultimo)}` }
    }
    return { ...grupo, etiqueta: corta(grupo.primero), largo: corta(grupo.primero) }
  })
  return { por, dias, puntos }
}

// Cuánto más o menos se vendió que en el período anterior, en porcentaje
// redondeado. Sin ventas antes no hay con qué comparar (null).
export const comparacion = (actual, anterior) => {
  if (!anterior) return null
  return Math.round((actual / anterior - 1) * 100)
}
