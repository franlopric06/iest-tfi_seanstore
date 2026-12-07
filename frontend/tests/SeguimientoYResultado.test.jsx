import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { guardarCarritoDePrueba, itemGuardado, montar } from './ayudas/compra.jsx'

const compras = vi.hoisted(() => ({ seguirPedido: vi.fn(), pedirArrepentimiento: vi.fn() }))
vi.mock('../src/services/compras.js', () => compras)

const { default: Seguimiento } = await import('../src/pages/tienda/Seguimiento.jsx')
const { default: ResultadoPago } = await import('../src/pages/tienda/ResultadoPago.jsx')
const { default: Arrepentimiento } = await import('../src/pages/tienda/Arrepentimiento.jsx')

const pedido = (estado, cambios = {}) => ({
  codigo: 'SS-0042',
  estado,
  tipo_entrega: 'retiro',
  metodo_pago: 'mercadopago',
  total: '24000.00',
  items: [{ nombre: 'Taza de cerámica', cantidad: 2, talle: null, color: 'Negro', precio_unitario: '12000.00' }],
  ...cambios,
})

beforeEach(() => {
  compras.seguirPedido.mockReset()
  compras.pedirArrepentimiento.mockReset()
})
afterEach(() => {
  cleanup()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('Seguimiento (etapa 2 · RF18)', () => {
  it('completa los datos desde el enlace del email y muestra la línea de tiempo', async () => {
    compras.seguirPedido.mockResolvedValue(pedido('en_produccion'))
    const usuario = userEvent.setup()
    montar(<Seguimiento />, { ruta: '/seguimiento?codigo=SS-0042&email=lucia@ejemplo.com' })
    expect(screen.getByLabelText('Código de pedido')).toHaveValue('SS-0042')
    await usuario.click(screen.getByRole('button', { name: 'Ver estado' }))

    expect(compras.seguirPedido).toHaveBeenCalledWith('SS-0042', 'lucia@ejemplo.com')
    const actual = await screen.findByText('En producción', { selector: 'li span' })
    expect(actual.closest('li')).toHaveAttribute('aria-current', 'step')
    expect(screen.queryByText('Enviado')).not.toBeInTheDocument()
  })

  it('muestra el error si no encuentra el pedido', async () => {
    compras.seguirPedido.mockRejectedValue(new Error('No encontramos un pedido con esos datos.'))
    const usuario = userEvent.setup()
    montar(<Seguimiento />)
    await usuario.type(screen.getByLabelText('Código de pedido'), 'SS-0001')
    await usuario.type(screen.getByLabelText('Email'), 'otro@ejemplo.com')
    await usuario.click(screen.getByRole('button', { name: 'Ver estado' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos un pedido con esos datos.')
  })
})

describe('Resultado del pago (etapa 2 · RF17)', () => {
  it('con el pedido guardado en la pestaña muestra la confirmación y vacía el carrito', async () => {
    window.sessionStorage.setItem('seanstore-ultimo-pedido', JSON.stringify({ codigo: 'SS-0042', email: 'lucia@ejemplo.com' }))
    guardarCarritoDePrueba([itemGuardado()])
    compras.seguirPedido.mockResolvedValue(pedido('pagado'))
    montar(<ResultadoPago />, { ruta: '/pago/resultado?codigo=SS-0042' })

    expect(await screen.findByText('¡Gracias! Tu pedido está confirmado.')).toBeInTheDocument()
    await waitFor(() => expect(JSON.parse(window.localStorage.getItem('seanstore-carrito'))).toEqual([]))
  })

  it('si sigue pendiente no vacía el carrito y deja revisar de nuevo', async () => {
    window.sessionStorage.setItem('seanstore-ultimo-pedido', JSON.stringify({ codigo: 'SS-0042', email: 'lucia@ejemplo.com' }))
    guardarCarritoDePrueba([itemGuardado()])
    compras.seguirPedido.mockResolvedValue(pedido('pendiente_pago'))
    montar(<ResultadoPago />, { ruta: '/pago/resultado?codigo=SS-0042' })

    expect(await screen.findByText(/Estamos esperando la confirmación/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Revisar de nuevo' })).toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem('seanstore-carrito'))).toHaveLength(1)
  })

  it('sin el email guardado no consulta y muestra el código para seguirlo', () => {
    montar(<ResultadoPago />, { ruta: '/pago/resultado?codigo=SS-0042' })
    expect(compras.seguirPedido).not.toHaveBeenCalled()
    expect(screen.getByText('SS-0042')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Seguir mi pedido' })).toHaveAttribute('href', '/seguimiento?codigo=SS-0042')
  })
})

describe('Botón de arrepentimiento (etapa 2 · RF33)', () => {
  it('envía el formulario y muestra el código de trámite', async () => {
    compras.pedirArrepentimiento.mockResolvedValue({ codigo: 'ARR-0007' })
    const usuario = userEvent.setup()
    montar(<Arrepentimiento />)
    await usuario.type(screen.getByLabelText('Código del pedido'), 'SS-0042')
    await usuario.type(screen.getByLabelText('Nombre y apellido'), 'Lucía Gómez')
    await usuario.type(screen.getByLabelText('Email'), 'lucia@ejemplo.com')
    await usuario.click(screen.getByRole('button', { name: 'Enviar pedido de arrepentimiento' }))

    expect(compras.pedirArrepentimiento).toHaveBeenCalledWith({ pedido_codigo: 'SS-0042', nombre: 'Lucía Gómez', email: 'lucia@ejemplo.com', motivo: '' })
    expect(await screen.findByRole('status')).toHaveTextContent('ARR-0007')
  })
})
