import { describe, expect, it } from 'vitest'
import { diaYMes, precioConDescuento, tieneDescuento } from '../src/utils/descuento.js'
import { borradorDesdeProducto, datosDesdeBorrador, validarBorrador, BORRADOR_VACIO } from '../src/utils/formularioProducto.js'

describe('Descuentos en la tienda', () => {
  it('calcula el precio igual que el servidor', () => {
    expect(precioConDescuento(12000, 20)).toBe(9600)
    expect(precioConDescuento(18500, 15)).toBe(15730)
    expect(precioConDescuento(5000, 0)).toBe(5000)
  })

  it('sabe si un producto tiene descuento y arma la fecha corta', () => {
    expect(tieneDescuento({ precio: '9600.00', precio_anterior: '12000.00', descuento: 20 })).toBe(true)
    expect(tieneDescuento({ precio: '12000.00', precio_anterior: null, descuento: 0 })).toBe(false)
    expect(diaYMes('2027-01-06')).toBe('06/01')
  })
})

describe('Descuento en el formulario de producto', () => {
  const etiquetas = { descuentoInvalido: 'mal' }
  const base = { ...BORRADOR_VACIO, nombre: 'Taza', categoria_id: '1', precio: '12000', stock: '3', colores: 'Blanco' }

  it('manda el porcentaje y la fecha solo si el descuento está activado', () => {
    expect(datosDesdeBorrador({ ...base, conDescuento: true, descuento: '20', descuento_hasta: '2027-01-06' })).toMatchObject({ precio: 12000, descuento: 20, descuento_hasta: '2027-01-06' })
    expect(datosDesdeBorrador({ ...base, conDescuento: false, descuento: '20', descuento_hasta: '2027-01-06' })).toMatchObject({ descuento: 0, descuento_hasta: null })
  })

  it('avisa si el porcentaje no está entre 1 y 90', () => {
    expect(validarBorrador({ ...base, conDescuento: true, descuento: '95' }, etiquetas).descuento).toBe('mal')
    expect(validarBorrador({ ...base, conDescuento: false, descuento: '95' }, etiquetas).descuento).toBeUndefined()
  })

  it('al editar, toma el precio normal y el descuento que tiene', () => {
    const borrador = borradorDesdeProducto({ nombre: 'Taza', precio: '12000.00', descuento: 20, descuento_hasta: '2027-01-06', colores: [] })
    expect(borrador).toMatchObject({ precio: '12000', conDescuento: true, descuento: '20', descuento_hasta: '2027-01-06' })
  })
})
