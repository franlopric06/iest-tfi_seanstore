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

// Completa los días sin ventas con 0, para que el gráfico no tenga huecos.
// Si el rango es largo (más de 62 días), agrupa por mes.
export const serieIngresos = (porDia, desde, hasta) => {
  const valores = new Map(porDia.map((fila) => [fila.dia, fila.ingresos]))
  const inicio = new Date(`${desde}T12:00:00Z`)
  const fin = new Date(`${hasta}T12:00:00Z`)
  const dias = Math.round((fin - inicio) / 86400000) + 1
  const porMes = dias > 62
  const serie = new Map()
  for (let i = 0; i < dias; i += 1) {
    const dia = new Date(inicio.getTime() + i * 86400000).toISOString().slice(0, 10)
    const clave = porMes ? dia.slice(0, 7) : dia
    serie.set(clave, (serie.get(clave) ?? 0) + (valores.get(dia) ?? 0))
  }
  return { porMes, puntos: [...serie].map(([clave, ingresos]) => ({ clave, ingresos })) }
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export const etiquetaPunto = (clave, porMes) =>
  porMes ? `${MESES[Number(clave.slice(5, 7)) - 1]} ${clave.slice(2, 4)}` : `${clave.slice(8, 10)}/${clave.slice(5, 7)}`
