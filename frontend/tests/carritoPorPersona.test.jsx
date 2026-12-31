import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import ProveedorCarrito from '../src/context/ProveedorCarrito.jsx'
import useCarrito from '../src/hooks/useCarrito.js'
import { borrarSesionCliente, guardarSesionCliente } from '../src/utils/sesionCliente.js'
import { guardarSesion } from '../src/utils/sesion.js'

// Token con forma de JWT que vence en una hora (la sesión del cliente lo revisa).
const token = () => `x.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.y`
const item = { id: 'taza', slug: 'taza', nombre: 'Taza', precio: 1000, cantidad: 2, foto: null, talle: null, color: null, disenoUrl: null }

const Contador = () => {
  const { unidades, agregar } = useCarrito()
  return (
    <>
      <p data-testid="unidades">{unidades}</p>
      <button type="button" onClick={() => agregar(item)}>Agregar</button>
    </>
  )
}

const armar = () => render(<ProveedorCarrito><Contador /></ProveedorCarrito>)
const unidades = () => screen.getByTestId('unidades').textContent

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})
afterEach(cleanup)

describe('El carrito no pasa de una persona a otra', () => {
  it('se vacía cuando el cliente cierra sesión', () => {
    guardarSesionCliente({ token: token(), usuario: { id: 3, nombre: 'Fran' } })
    armar()
    act(() => screen.getByRole('button', { name: 'Agregar' }).click())
    expect(unidades()).toBe('2')
    act(() => borrarSesionCliente())
    expect(unidades()).toBe('0')
  })

  it('se vacía cuando entra el administrador', () => {
    armar()
    act(() => screen.getByRole('button', { name: 'Agregar' }).click())
    act(() => guardarSesion(token()))
    expect(unidades()).toBe('0')
  })

  it('se conserva si alguien sin cuenta arma el carrito y después ingresa', () => {
    armar()
    act(() => screen.getByRole('button', { name: 'Agregar' }).click())
    act(() => guardarSesionCliente({ token: token(), usuario: { id: 3, nombre: 'Fran' } }))
    expect(unidades()).toBe('2')
  })

  it('al abrir la tienda con otra cuenta no muestra el carrito guardado de la anterior', () => {
    guardarSesionCliente({ token: token(), usuario: { id: 3, nombre: 'Fran' } })
    const { unmount } = armar()
    act(() => screen.getByRole('button', { name: 'Agregar' }).click())
    unmount()
    guardarSesionCliente({ token: token(), usuario: { id: 8, nombre: 'Otra' } })
    armar()
    expect(unidades()).toBe('0')
  })
})
