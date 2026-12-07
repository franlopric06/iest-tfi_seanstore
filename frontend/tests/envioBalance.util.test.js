import { describe, expect, it } from 'vitest'
import { costoEnvio, provinciasDe } from '../src/utils/envio.js'
import { etiquetaPunto, rangoRapido, serieIngresos } from '../src/utils/balance.js'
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
  it('completa los días sin ventas y agrupa por mes si el rango es largo', () => {
    const corto = serieIngresos([{ dia: '2026-12-02', ingresos: 500 }], '2026-12-01', '2026-12-03')
    expect(corto.porMes).toBe(false)
    expect(corto.puntos.map((punto) => punto.ingresos)).toEqual([0, 500, 0])
    const largo = serieIngresos([{ dia: '2026-01-15', ingresos: 100 }, { dia: '2026-03-01', ingresos: 50 }], '2026-01-01', '2026-12-31')
    expect(largo.porMes).toBe(true)
    expect(largo.puntos).toHaveLength(12)
    expect(etiquetaPunto('2026-03', true)).toBe('mar 26')
    expect(etiquetaPunto('2026-12-07', false)).toBe('07/12')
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
