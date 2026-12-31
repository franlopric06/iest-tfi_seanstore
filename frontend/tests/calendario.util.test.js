import { describe, expect, it } from 'vitest'
import { celdasDelMes, ordenarRango, primeroDelMes, sumarDias, sumarMeses } from '../src/utils/calendario.js'

describe('Cuentas del calendario', () => {
  it('suma días y meses cruzando el fin de mes y de año', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(sumarDias('2026-03-01', -1)).toBe('2026-02-28')
    expect(sumarMeses('2026-12-15', 1)).toBe('2027-01-01')
    expect(sumarMeses('2026-01-31', -1)).toBe('2025-12-01')
    expect(primeroDelMes('2026-12-30')).toBe('2026-12-01')
  })

  it('arma el mes empezando el lunes', () => {
    // El 1/12/2026 es martes: un lugar vacío antes.
    const celdas = celdasDelMes('2026-12-20')
    expect(celdas[0]).toBeNull()
    expect(celdas[1]).toBe('2026-12-01')
    expect(celdas.filter(Boolean)).toHaveLength(31)
    // El 1/2/2026 es domingo: seis lugares vacíos.
    expect(celdasDelMes('2026-02-10').indexOf('2026-02-01')).toBe(6)
  })

  it('ordena el rango aunque se toque primero el día más nuevo', () => {
    expect(ordenarRango('2026-12-20', '2026-12-05')).toEqual({ desde: '2026-12-05', hasta: '2026-12-20' })
  })
})
