import { useState } from 'react'
import textos from '../data/textos'
import { colorDisponible, stockDe, talleDisponible, tieneVariantes } from '../utils/variantes.js'

const CANTIDAD_MINIMA = 1
const CANTIDAD_MAXIMA = 50

// Elección de color, talle y cantidad en el detalle. Desde la etapa 2 conoce el
// stock de cada color y talle: no preselecciona opciones sin stock y la
// cantidad no puede pasar de lo que hay de la combinación elegida.
export function useSeleccionPedido(producto) {
  const variantes = Array.isArray(producto?.variantes) ? producto.variantes : []
  const coloresDisponibles = Array.isArray(producto?.colores) ? producto.colores : []
  const tallesDisponibles = Array.isArray(producto?.talles) ? producto.talles : []
  const unicoConStock = (lista, disponible) =>
    lista.length === 1 && disponible(lista[0]) ? lista[0] : null
  const colorUnico = unicoConStock(coloresDisponibles, (c) => colorDisponible(variantes, c))
  const talleUnico = unicoConStock(tallesDisponibles, (t) => talleDisponible(variantes, t))

  const [color, setColor] = useState(colorUnico)
  const [talle, setTalle] = useState(talleUnico)
  const [cantidad, setCantidad] = useState(1)

  const faltaColor = coloresDisponibles.length > 1 && color === null
  const faltaTalle = tallesDisponibles.length > 1 && talle === null
  const combinacionElegida = color !== null && (tallesDisponibles.length === 0 || talle !== null)
  // Stock de lo elegido: el de la variante, o el general si no hay variantes.
  const stockElegido = !combinacionElegida
    ? null
    : tieneVariantes(variantes)
      ? stockDe(variantes, color, tallesDisponibles.length === 0 ? null : talle)
      : Number(producto?.stock ?? 0)
  const tope = Math.max(CANTIDAD_MINIMA, Math.min(CANTIDAD_MAXIMA, stockElegido ?? CANTIDAD_MAXIMA))

  return {
    color,
    elegirColor: setColor,
    talle,
    elegirTalle: setTalle,
    cantidad: Math.min(cantidad, tope),
    cambiarCantidad: (valor) =>
      setCantidad(Math.min(tope, Math.max(CANTIDAD_MINIMA, Math.trunc(Number(valor) || 0)))),
    faltaColor,
    avisoColor: faltaColor ? textos.whatsapp.avisoColor : null,
    faltaTalle,
    avisoTalle: faltaTalle ? textos.whatsapp.avisoTalle : null,
    stockElegido,
    maximo: tope,
    sinStockElegido: stockElegido === 0,
    colorConStock: (nombre) => colorDisponible(variantes, nombre),
    // El talle se tacha según el color elegido; el color, solo si no queda en ningún talle.
    talleConStock: (nombre) => talleDisponible(variantes, nombre, color),
  }
}
