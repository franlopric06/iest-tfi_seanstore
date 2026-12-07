import { describe, expect, it } from 'vitest'
import { grillaDesdeVariantes, totalGrilla, variantesDesdeGrilla } from '../src/utils/stockVariantes.js'
import { colorDisponible, stockDe, talleDisponible } from '../src/utils/variantes.js'

describe('Grilla de stock del panel (etapa 2)', () => {
  it('arma todas las combinaciones y conserva lo cargado', () => {
    const grilla = grillaDesdeVariantes({
      colores: ['Blanco', 'Negro'],
      talles: ['S', 'M'],
      variantes: [{ color: 'Negro', talle: 'M', stock: 4 }],
    })
    expect(grilla).toEqual({ 'Blanco|S': '', 'Blanco|M': '', 'Negro|S': '', 'Negro|M': '4' })
  })

  it('sin talles, una columna por color', () => {
    expect(grillaDesdeVariantes({ colores: ['Blanco'], talles: [], variantes: [{ color: 'Blanco', talle: null, stock: 2 }] }))
      .toEqual({ 'Blanco|': '2' })
  })

  it('las celdas vacías cuentan como 0 y lo inválido corta', () => {
    expect(variantesDesdeGrilla({ 'Blanco|S': '', 'Negro|': '3' })).toEqual([
      { color: 'Blanco', talle: 'S', stock: 0 },
      { color: 'Negro', talle: null, stock: 3 },
    ])
    expect(variantesDesdeGrilla({ 'Blanco|S': '-1' })).toBeNull()
    expect(variantesDesdeGrilla({ 'Blanco|S': '1.5' })).toBeNull()
    expect(totalGrilla({ a: '3', b: '', c: 'x', d: '2' })).toBe(5)
  })
})

describe('Stock por variante en la tienda (etapa 2)', () => {
  const variantes = [
    { color: 'Blanco', talle: 'S', stock: 2 },
    { color: 'Blanco', talle: 'M', stock: 0 },
    { color: 'Negro', talle: 'S', stock: 0 },
  ]
  it('sabe qué colores y talles tienen stock', () => {
    expect(colorDisponible(variantes, 'Blanco')).toBe(true)
    expect(colorDisponible(variantes, 'Negro')).toBe(false)
    expect(talleDisponible(variantes, 'M')).toBe(false)
    expect(stockDe(variantes, 'Blanco', 'S')).toBe(2)
    expect(stockDe(variantes, 'Rojo', 'S')).toBe(0)
  })
  it('sin variantes cargadas todo está disponible', () => {
    expect(colorDisponible([], 'Negro')).toBe(true)
    expect(talleDisponible(undefined, 'M')).toBe(true)
  })
})
