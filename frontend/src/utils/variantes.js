// Stock por color y talle en la tienda (etapa 2). Funciones puras sobre la
// lista de variantes que manda la API: [{ color, talle, stock }].
// Si el producto no tiene variantes cargadas, todo se considera disponible y
// manda el stock general del producto.

const mismoTalle = (a, b) => (a ?? '') === (b ?? '')

export const tieneVariantes = (variantes) => Array.isArray(variantes) && variantes.length > 0

export const stockDe = (variantes, color, talle) => {
  const variante = variantes.find((v) => v.color === color && mismoTalle(v.talle, talle))
  return variante ? variante.stock : 0
}

// Un color está disponible si tiene stock en algún talle (o en el talle elegido).
export const colorDisponible = (variantes, color, talle = null) =>
  !tieneVariantes(variantes) ||
  variantes.some((v) => v.color === color && v.stock > 0 && (talle === null || mismoTalle(v.talle, talle)))

export const talleDisponible = (variantes, talle, color = null) =>
  !tieneVariantes(variantes) ||
  variantes.some((v) => mismoTalle(v.talle, talle) && v.stock > 0 && (color === null || v.color === color))
