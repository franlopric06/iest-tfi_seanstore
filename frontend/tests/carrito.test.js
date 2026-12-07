import { afterEach, describe, expect, it } from 'vitest'
import {
  agregarItem,
  calcularSubtotal,
  cambiarCantidad,
  contarUnidades,
  crearIdItem,
  itemsParaPedido,
  leerCarrito,
  quitarItem,
} from '../src/utils/carrito.js'
import { validarDatos, validarEntrega } from '../src/utils/validarCheckout.js'

const taza = { slug: 'taza', nombre: 'Taza', precio: 12000.5, stock: 5, color: 'Negro', talle: null, cantidad: 2, disenoUrl: 'https://x/disenos/a.png' }

describe('carrito (etapa 2 · RF11)', () => {
  afterEach(() => window.localStorage.clear())

  it('suma la cantidad si se agrega el mismo producto con el mismo diseño', () => {
    const items = agregarItem(agregarItem([], taza), { ...taza, cantidad: 1 })
    expect(items).toHaveLength(1)
    expect(items[0].cantidad).toBe(3)
  })

  it('separa el mismo producto con otro diseño o color', () => {
    const items = agregarItem(agregarItem([], taza), { ...taza, disenoUrl: 'https://x/disenos/b.png' })
    expect(items).toHaveLength(2)
    expect(crearIdItem(items[0])).not.toBe(crearIdItem(items[1]))
  })

  it('no deja pasar del stock ni bajar de 1', () => {
    const [item] = agregarItem([], { ...taza, cantidad: 9 })
    expect(item.cantidad).toBe(5)
    expect(cambiarCantidad([item], item.id, 0)[0].cantidad).toBe(1)
    expect(cambiarCantidad([item], item.id, 'abc')[0].cantidad).toBe(1)
  })

  it('calcula unidades y subtotal en centavos', () => {
    const items = agregarItem([], { ...taza, cantidad: 3, precio: 0.1 })
    expect(contarUnidades(items)).toBe(3)
    expect(calcularSubtotal(items)).toBe(0.3)
  })

  it('quita un ítem', () => {
    const items = agregarItem([], taza)
    expect(quitarItem(items, items[0].id)).toEqual([])
  })

  it('lo que va al servidor no lleva precios', () => {
    const [enviado] = itemsParaPedido(agregarItem([], { ...taza, nota: '' }))
    expect(enviado).toEqual({ slug: 'taza', cantidad: 2, talle: null, color: 'Negro', diseno_url: taza.disenoUrl, nota: null })
  })

  it('ignora un carrito guardado roto', () => {
    window.localStorage.setItem('seanstore-carrito', '{roto')
    expect(leerCarrito()).toEqual([])
    window.localStorage.setItem('seanstore-carrito', JSON.stringify([{ id: 1 }]))
    expect(leerCarrito()).toEqual([])
  })
})

describe('validarCheckout', () => {
  it('marca los datos que faltan', () => {
    expect(validarDatos({ nombre: '', email: 'x', telefono: '12' })).toEqual({
      nombre: 'Falta tu nombre',
      email: 'Revisá tu email',
      telefono: 'Revisá tu teléfono',
    })
    expect(validarDatos({ nombre: 'Lu', email: 'lu@ejemplo.com', telefono: '+54 9 3837 123456' })).toEqual({})
  })

  it('pide la dirección solo si es envío', () => {
    expect(validarEntrega({ tipo: 'retiro', direccion: '' })).toEqual({})
    expect(validarEntrega({ tipo: 'envio', direccion: '' })).toEqual({
      provincia: 'Elegí tu provincia',
      localidad: 'Falta la localidad',
      codigoPostal: 'Revisá el código postal',
      direccion: 'Falta la calle y el número',
    })
    expect(validarEntrega({ tipo: 'envio', direccion: 'San Martín 123', provincia: 'catamarca', localidad: 'Tinogasta', codigoPostal: 'K5340' })).toEqual({})
  })
})
