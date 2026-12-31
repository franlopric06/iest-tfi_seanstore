import { describe, expect, it } from 'vitest'
import curvaSuave from '../src/utils/curvaSuave.js'

describe('curvaSuave', () => {
  it('sin puntos no dibuja nada y con uno solo se para en él', () => {
    expect(curvaSuave([], [])).toBe('')
    expect(curvaSuave([5], [10])).toBe('M5 10')
  })

  it('pasa por todos los puntos con un tramo curvo entre cada par', () => {
    const d = curvaSuave([0, 10, 20], [50, 0, 50])
    expect(d.startsWith('M0 50')).toBe(true)
    expect(d.match(/C/g)).toHaveLength(2)
    expect(d.endsWith('20 50')).toBe(true)
  })

  it('en un tramo plano no se sale de la línea', () => {
    const numeros = curvaSuave([0, 10], [30, 30]).match(/-?[\d.]+/g).map(Number)
    // Las coordenadas "y" (posiciones impares) quedan todas en 30.
    expect(numeros.filter((_, indice) => indice % 2 === 1)).toEqual([30, 30, 30, 30])
  })
})
