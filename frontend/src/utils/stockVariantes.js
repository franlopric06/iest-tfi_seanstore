// Funciones puras de la grilla de stock por color y talle del panel (etapa 2).

export const claveCelda = (color, talle) => `${color}|${talle ?? ''}`

// Arma la grilla con todas las combinaciones de colores y talles del producto.
// Lo que ya estaba cargado conserva su número; lo nuevo arranca vacío.
export const grillaDesdeVariantes = ({ colores = [], talles = [], variantes = [] }) => {
  const cargadas = new Map(variantes.map((v) => [claveCelda(v.color, v.talle), String(v.stock)]))
  const columnas = talles.length > 0 ? talles : [null]
  const grilla = {}
  for (const color of colores) {
    for (const talle of columnas) {
      const clave = claveCelda(color, talle)
      grilla[clave] = cargadas.get(clave) ?? ''
    }
  }
  return grilla
}

const esCantidad = (texto) => /^\d+$/.test(texto.trim()) && Number(texto) <= 1000000

// Una celda vacía cuenta como 0. Devuelve null si algún número no sirve.
export const variantesDesdeGrilla = (grilla) => {
  const variantes = []
  for (const [clave, valor] of Object.entries(grilla)) {
    const texto = valor.trim() === '' ? '0' : valor
    if (!esCantidad(texto)) return null
    const separador = clave.indexOf('|')
    const talle = clave.slice(separador + 1)
    variantes.push({ color: clave.slice(0, separador), talle: talle === '' ? null : talle, stock: Number(texto) })
  }
  return variantes
}

export const totalGrilla = (grilla) =>
  Object.values(grilla).reduce((suma, valor) => suma + (esCantidad(valor) ? Number(valor) : 0), 0)
