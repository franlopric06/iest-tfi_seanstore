import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

// Guarda las props que recibe el formulario de Mercado Pago en cada dibujo.
const dibujos = vi.hoisted(() => [])
vi.mock('@mercadopago/sdk-react', () => ({
  initMercadoPago: vi.fn(),
  Payment: (props) => {
    dibujos.push(props)
    return <p>Formulario de Mercado Pago</p>
  },
}))
vi.mock('../src/services/compras.js', () => ({ procesarPago: vi.fn() }))

vi.stubEnv('VITE_MP_PUBLIC_KEY', 'APP_USR-prueba')
const { default: PagoMercadoPago } = await import('../src/components/compra/PagoMercadoPago.jsx')

afterEach(cleanup)

const pedido = { codigo: 'SS-0042', email: 'lucia@ejemplo.com', total: '3000.00', preferencia_id: 'pref-1' }

describe('Pago con Mercado Pago · el formulario no se vuelve a cargar', () => {
  it('aunque la pantalla cambie, recibe la misma configuración y las mismas funciones', async () => {
    const { rerender } = render(<PagoMercadoPago pedido={pedido} alTerminar={() => {}} />)
    await screen.findByText('Formulario de Mercado Pago')
    rerender(<PagoMercadoPago pedido={{ ...pedido }} alTerminar={() => {}} />)
    const primero = dibujos[0]
    const ultimo = dibujos.at(-1)
    expect(dibujos.length).toBeGreaterThan(1)
    expect(ultimo.initialization).toBe(primero.initialization)
    expect(ultimo.customization).toBe(primero.customization)
    expect(ultimo.onSubmit).toBe(primero.onSubmit)
    expect(ultimo.onError).toBe(primero.onError)
    expect(ultimo.customization.paymentMethods).toMatchObject({ creditCard: 'all', debitCard: 'all', prepaidCard: 'all', mercadoPago: 'all' })
  })

  it('un aviso menor (non_critical) no muestra el cartel; un error crítico sí', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<PagoMercadoPago pedido={pedido} alTerminar={() => {}} />)
    await screen.findByText('Formulario de Mercado Pago')
    act(() => dibujos.at(-1).onError({ type: 'non_critical', cause: 'missing_payment_information' }))
    expect(screen.queryByText(/no está disponible/)).not.toBeInTheDocument()
    act(() => dibujos.at(-1).onError({ type: 'critical', cause: 'fields_setup_failed' }))
    expect(screen.getByText(/no está disponible/)).toBeInTheDocument()
  })
})
