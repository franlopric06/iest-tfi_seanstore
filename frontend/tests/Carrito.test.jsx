import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Carrito from '../src/pages/tienda/Carrito.jsx'
import { guardarCarritoDePrueba, itemGuardado, montar } from './ayudas/compra.jsx'

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

describe('Página del carrito (etapa 2 · RF11)', () => {
  it('muestra el estado vacío con enlace al catálogo', () => {
    montar(<Carrito />)
    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ver catálogo/ })).toHaveAttribute('href', '/catalogo')
  })

  it('lista los productos con la miniatura del diseño y el total', () => {
    guardarCarritoDePrueba([itemGuardado()])
    montar(<Carrito />)
    expect(screen.getByRole('img', { name: 'Diseño para Taza de cerámica' })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'Resumen del pedido' })).toHaveTextContent('$ 24.000')
    expect(screen.getByRole('link', { name: 'Ir a pagar' })).toHaveAttribute('href', '/checkout')
  })

  it('cambia la cantidad al salir del campo y recalcula el total', async () => {
    guardarCarritoDePrueba([itemGuardado()])
    const usuario = userEvent.setup()
    montar(<Carrito />)
    const cantidad = screen.getByLabelText('Cantidad')
    await usuario.clear(cantidad)
    await usuario.type(cantidad, '3')
    await usuario.tab()
    expect(screen.getByRole('complementary', { name: 'Resumen del pedido' })).toHaveTextContent('$ 36.000')
  })

  it('quita un producto', async () => {
    guardarCarritoDePrueba([itemGuardado()])
    const usuario = userEvent.setup()
    montar(<Carrito />)
    await usuario.click(screen.getByRole('button', { name: 'Quitar Taza de cerámica del carrito' }))
    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
  })
})
