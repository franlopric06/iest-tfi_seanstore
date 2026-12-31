import { describe, expect, it } from 'vitest'
import { costoEnvio, provinciasDe } from '../src/utils/envio.js'
import { agrupacion, comparacion, rangoRapido, serieComparada } from '../src/utils/balance.js'
import { cuerpoPedidoMedida, subtotalItems } from '../src/utils/pedidoMedida.js'

const zonas = [
  { clave: 'tinogasta', nombre: 'Tinogasta (CP 5340)', costo: 2000 },
  { clave: 'catamarca', nombre: 'Catamarca', costo: 5500 },
  { clave: 'salta', nombre: 'Salta', costo: null },
]

describe('Costo de envío en el checkout', () => {
  it('usa el costo de Tinogasta con el CP 5340 y el de la provincia en el resto', () => {
    expect(costoEnvio(zonas, 'catamarca', 'K5340')).toEqual({ costo: 2000, aCoordinar: false })
    expect(costoEnvio(zonas, 'catamarca', '4750')).toEqual({ costo: 5500, aCoordinar: false })
    expect(costoEnvio(zonas, 'salta', '4400')).toEqual({ costo: 0, aCoordinar: true })
    expect(costoEnvio(zonas, '', '')).toBeNull()
    expect(provinciasDe(zonas).map((zona) => zona.clave)).toEqual(['catamarca', 'salta'])
  })
})

describe('Balance', () => {
  it('agrupa por día, semana o mes según la cantidad de días', () => {
    expect(agrupacion(14)).toBe('dia')
    expect(agrupacion(30)).toBe('semana')
    expect(agrupacion(365)).toBe('mes')
  })

  it('arma los puntos con el período anterior alineado día por día', () => {
    const corto = serieComparada(
      [{ dia: '2026-12-02', ingresos: 500 }],
      [{ dia: '2026-11-29', ingresos: 300 }],
      '2026-12-01',
      '2026-12-03',
      '2026-11-28'
    )
    expect(corto.por).toBe('dia')
    expect(corto.puntos.map((punto) => [punto.a, punto.b])).toEqual([[0, 0], [500, 300], [0, 0]])
    expect(corto.puntos[1]).toMatchObject({ etiqueta: '02/12', largo: '02/12' })

    const mes = serieComparada([{ dia: '2026-12-09', ingresos: 100 }], [], '2026-12-01', '2026-12-30', '2026-11-01')
    expect(mes.por).toBe('semana')
    // 30 días: la última semana termina el 30/12 y los 2 días sueltos del
    // principio se suman a la primera semana.
    expect(mes.puntos).toHaveLength(4)
    expect(mes.puntos[0]).toMatchObject({ a: 100, largo: 'semana del 01/12 al 09/12' })
    expect(mes.puntos[3]).toMatchObject({ largo: 'semana del 24/12 al 30/12' })

    const anio = serieComparada([{ dia: '2026-03-01', ingresos: 50 }], [], '2026-01-01', '2026-12-31', '2025-01-01')
    expect(anio.por).toBe('mes')
    expect(anio.puntos).toHaveLength(12)
    expect(anio.puntos[2]).toMatchObject({ a: 50, etiqueta: 'mar 26' })
  })

  it('calcula cuánto más o menos se vendió que antes', () => {
    expect(comparacion(150, 100)).toBe(50)
    expect(comparacion(80, 100)).toBe(-20)
    expect(comparacion(100, 0)).toBeNull()
  })

  it('arma los rangos rápidos en hora de Argentina', () => {
    const ahora = Date.parse('2026-12-07T02:00:00Z') // 6/12 a las 23 en Argentina
    expect(rangoRapido('hoy', ahora)).toEqual({ desde: '2026-12-06', hasta: '2026-12-06' })
    expect(rangoRapido('anio', ahora).desde).toBe('2026-01-01')
  })
})

describe('Pedido a medida', () => {
  it('suma en centavos y arma el cuerpo para la API', () => {
    const items = [{ productoId: '3', cantidad: '12', precio: '10500.5', color: 'Blanco', talle: '', nota: ' Logo ', diseno: { url: 'u' } }]
    expect(subtotalItems(items)).toBe(126006)
    const cuerpo = cuerpoPedidoMedida({
      cliente: { nombre: ' Juan ', email: 'j@e.com', telefono: '3837' },
      entrega: { tipo: 'retiro' },
      items,
      enviarEmail: true,
    })
    expect(cuerpo).toEqual({
      nombre: 'Juan',
      email: 'j@e.com',
      telefono: '3837',
      tipo_entrega: 'retiro',
      items: [{ producto_id: 3, cantidad: 12, precio_unitario: 10500.5, color: 'Blanco', talle: null, nota: 'Logo', diseno_url: 'u' }],
      enviar_email: true,
    })
  })
})
