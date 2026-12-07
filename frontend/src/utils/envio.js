// Costo del envío en el checkout (etapa 2). Hace la misma cuenta que el
// servidor (services/envios.js), solo para mostrarla: el total final lo
// calcula el servidor con la tabla de zonas.

export const CP_TINOGASTA = '5340'

export const numeroPostal = (codigo) => String(codigo ?? '').match(/\d{4}/)?.[0] ?? null

// Devuelve { costo, aCoordinar } o null si todavía no eligió la provincia.
export const costoEnvio = (zonas, provincia, codigoPostal) => {
  const lista = Array.isArray(zonas) ? zonas : []
  const zonaProvincia = lista.find((zona) => zona.clave === provincia)
  if (!zonaProvincia) return null
  const local = lista.find((zona) => zona.clave === 'tinogasta')
  const esTinogasta = provincia === 'catamarca' && numeroPostal(codigoPostal) === CP_TINOGASTA
  const zona = esTinogasta && local?.costo != null ? local : zonaProvincia
  return zona.costo == null ? { costo: 0, aCoordinar: true } : { costo: Number(zona.costo), aCoordinar: false }
}

// Las provincias para elegir (la zona "Tinogasta" sale sola por el código postal).
export const provinciasDe = (zonas) => (Array.isArray(zonas) ? zonas.filter((zona) => zona.clave !== 'tinogasta') : [])
