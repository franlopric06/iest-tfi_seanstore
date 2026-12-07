// Lógica del carrito (RF11) en funciones puras: reciben la lista y devuelven
// una lista nueva, sin tocar la anterior. El carrito vive en el navegador
// (localStorage) para no perderlo al cerrar la pestaña.

const CLAVE = 'seanstore-carrito'
export const CANTIDAD_MAXIMA = 500

// Dos productos iguales con distinto diseño, talle o color son ítems distintos.
// Los productos con diseño del catálogo no llevan disenoUrl (etapa 2).
export const crearIdItem = ({ slug, talle, color, disenoUrl }) =>
  [slug, talle ?? '', color ?? '', disenoUrl ?? ''].join('|')

const tope = (item) =>
  Math.min(CANTIDAD_MAXIMA, Number(item.stock) > 0 ? Number(item.stock) : CANTIDAD_MAXIMA)

const ajustar = (cantidad, item) =>
  Math.min(tope(item), Math.max(1, Math.trunc(Number(cantidad) || 1)))

export const agregarItem = (items, nuevo) => {
  const id = crearIdItem(nuevo)
  const existente = items.find((item) => item.id === id)
  if (existente) {
    return items.map((item) =>
      item.id === id ? { ...item, cantidad: ajustar(item.cantidad + nuevo.cantidad, item) } : item,
    )
  }
  return [...items, { ...nuevo, id, cantidad: ajustar(nuevo.cantidad, nuevo) }]
}

export const cambiarCantidad = (items, id, cantidad) =>
  items.map((item) => (item.id === id ? { ...item, cantidad: ajustar(cantidad, item) } : item))

export const quitarItem = (items, id) => items.filter((item) => item.id !== id)

export const contarUnidades = (items) => items.reduce((suma, item) => suma + item.cantidad, 0)

// Suma en centavos para no arrastrar errores de los números con coma.
export const calcularSubtotal = (items) =>
  items.reduce((suma, item) => suma + Math.round(Number(item.precio) * 100) * item.cantidad, 0) / 100

// Lo que viaja al servidor: sin precios (el servidor usa los de la base).
export const itemsParaPedido = (items) =>
  items.map(({ slug, cantidad, talle, color, disenoUrl, nota }) => ({
    slug,
    cantidad,
    talle: talle || null,
    color: color || null,
    diseno_url: disenoUrl || null,
    nota: nota || null,
  }))

const esItemValido = (item) =>
  item && typeof item.id === 'string' && typeof item.slug === 'string' &&
  Number.isInteger(item.cantidad) && item.cantidad > 0 &&
  (item.disenoUrl === null || item.disenoUrl === undefined || typeof item.disenoUrl === 'string')

// localStorage puede no estar (modo privado, permisos): nunca rompe la página.
export const leerCarrito = () => {
  try {
    const guardado = JSON.parse(window.localStorage.getItem(CLAVE) ?? '[]')
    return Array.isArray(guardado) ? guardado.filter(esItemValido) : []
  } catch {
    return []
  }
}

export const guardarCarrito = (items) => {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(items))
  } catch {
    // Sin almacenamiento, el carrito dura mientras la pestaña esté abierta.
  }
}
