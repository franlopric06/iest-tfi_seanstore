import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DISENO, guardarCarritoDePrueba, itemGuardado, montar } from './ayudas/compra.jsx'

const compras = vi.hoisted(() => ({ crearPedido: vi.fn(), procesarPago: vi.fn() }))
vi.mock('../src/services/compras.js', () => compras)

const cuentas = vi.hoisted(() => ({
  obtenerZonasEnvio: vi.fn(() =>
    Promise.resolve([
      { clave: 'tinogasta', nombre: 'Tinogasta (CP 5340)', costo: 2000 },
      { clave: 'catamarca', nombre: 'Catamarca', costo: 5500 },
      { clave: 'salta', nombre: 'Salta', costo: null },
    ]),
  ),
}))
vi.mock('../src/services/cuentas.js', () => cuentas)

// El Brick real necesita internet: acá se reemplaza por un botón que "paga".
const sdk = vi.hoisted(() => ({
  initMercadoPago: vi.fn(),
  Payment: ({ initialization, customization, onSubmit }) => (
    <button
      type="button"
      data-medios={Object.keys(customization?.paymentMethods ?? {}).join(',')}
      onClick={() => onSubmit({ selectedPaymentMethod: 'credit_card', formData: { token: 'tok', payment_method_id: 'visa' } }).catch(() => {})}
    >
      Brick por {initialization.amount}
    </button>
  ),
}))
vi.mock('@mercadopago/sdk-react', () => sdk)

const { default: Checkout } = await import('../src/pages/tienda/Checkout.jsx')

const completarDatos = async (usuario) => {
  await usuario.type(screen.getByLabelText('Nombre y apellido'), 'Lucía Gómez')
  await usuario.type(screen.getByLabelText('Email'), 'lucia@ejemplo.com')
  await usuario.type(screen.getByLabelText('Teléfono (WhatsApp)'), '3837 123456')
  await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
}

beforeEach(() => {
  guardarCarritoDePrueba([itemGuardado()])
  compras.crearPedido.mockReset()
  compras.procesarPago.mockReset()
  vi.stubEnv('VITE_MP_PUBLIC_KEY', 'TEST-123')
})
afterEach(() => {
  cleanup()
  window.localStorage.clear()
  window.sessionStorage.clear()
  vi.unstubAllEnvs()
})

const abrir = () => montar(<Checkout />, { ruta: '/checkout', camino: '/checkout' })

describe('Checkout en 3 pasos (etapa 2 · RF12, RF13, RF14)', () => {
  it('no avanza sin los datos y muestra los errores debajo de cada campo', async () => {
    const usuario = userEvent.setup()
    abrir()
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText('Falta tu nombre')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('list', { name: /Paso 1 de 3/ })).toBeInTheDocument()
  })

  it('con envío pide la dirección y no deja pagar en el local', async () => {
    const usuario = userEvent.setup()
    abrir()
    await completarDatos(usuario)
    await usuario.click(screen.getByRole('button', { name: /Envío a domicilio/ }))
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText('Falta la calle y el número')).toBeInTheDocument()
    expect(screen.getByLabelText('Provincia')).toHaveAttribute('aria-invalid', 'true')
    await usuario.selectOptions(await screen.findByLabelText('Provincia'), 'catamarca')
    await usuario.type(screen.getByLabelText('Localidad'), 'Tinogasta')
    await usuario.type(screen.getByLabelText('Código postal'), '5340')
    await usuario.type(screen.getByLabelText('Calle y número'), 'San Martín 123')
    // En Tinogasta se usa el costo local, y se suma al total del resumen.
    expect(screen.getByText('Costo del envío: $ 2.000')).toBeInTheDocument()
    await usuario.clear(screen.getByLabelText('Código postal'))
    await usuario.type(screen.getByLabelText('Código postal'), '4750')
    expect(screen.getByText('Costo del envío: $ 5.500')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByRole('button', { name: /Pagar al retirar en el local/ })).toBeDisabled()
    expect(screen.getByText('Pago 100% protegido')).toBeInTheDocument()
  })

  it('retiro y pago en el local: crea el pedido sin precios, vacía el carrito y va al resultado', async () => {
    compras.crearPedido.mockResolvedValue({ codigo: 'SS-0042', email: 'lucia@ejemplo.com', metodo_pago: 'en_local', estado: 'pagado', total: '24000.00' })
    const usuario = userEvent.setup()
    abrir()
    await completarDatos(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    await usuario.click(screen.getByRole('button', { name: /Pagar al retirar en el local/ }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(compras.crearPedido).toHaveBeenCalledWith({
      nombre: 'Lucía Gómez',
      email: 'lucia@ejemplo.com',
      telefono: '3837 123456',
      tipo_entrega: 'retiro',
      direccion_envio: null,
      metodo_pago: 'en_local',
      items: [{ slug: 'taza', cantidad: 2, talle: null, color: 'Negro', diseno_url: DISENO, nota: null }],
    })
    expect(await screen.findByTestId('ubicacion')).toHaveTextContent('/pago/resultado?codigo=SS-0042')
    expect(JSON.parse(window.localStorage.getItem('seanstore-carrito'))).toEqual([])
    expect(JSON.parse(window.sessionStorage.getItem('seanstore-ultimo-pedido'))).toEqual({ codigo: 'SS-0042', email: 'lucia@ejemplo.com' })
  })

  it('muestra el error del servidor (por ejemplo, sin stock) y no avanza', async () => {
    compras.crearPedido.mockRejectedValue(new Error('No hay stock suficiente de Taza: quedan 1.'))
    const usuario = userEvent.setup()
    abrir()
    await completarDatos(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    await usuario.click(screen.getByRole('button', { name: /Pagar al retirar/ }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay stock suficiente de Taza: quedan 1.')
  })

  it('pide elegir cómo pagar antes de confirmar', async () => {
    const usuario = userEvent.setup()
    abrir()
    await completarDatos(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Elegí cómo querés pagar')
    expect(compras.crearPedido).not.toHaveBeenCalled()
  })

  it('con Mercado Pago muestra el Brick con el total del servidor y, al aprobarse, va al resultado', async () => {
    compras.crearPedido.mockResolvedValue({ codigo: 'SS-0043', email: 'lucia@ejemplo.com', metodo_pago: 'mercadopago', estado: 'pendiente_pago', total: '24000.00', preferencia_id: null })
    compras.procesarPago.mockResolvedValue({ codigo: 'SS-0043', estado: 'approved', mensaje: 'ok' })
    const usuario = userEvent.setup()
    abrir()
    await completarDatos(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    await usuario.click(screen.getByRole('button', { name: /Pagar con Mercado Pago/ }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(await screen.findByText('Pedido SS-0043 creado. Completá el pago para confirmarlo.')).toBeInTheDocument()
    // Acepta crédito, débito y prepagas (como la tarjeta de Mercado Pago).
    expect(await screen.findByRole('button', { name: 'Brick por 24000' })).toHaveAttribute('data-medios', 'creditCard,debitCard,prepaidCard')
    await usuario.click(await screen.findByRole('button', { name: 'Brick por 24000' }))
    expect(compras.procesarPago).toHaveBeenCalledWith('SS-0043', 'lucia@ejemplo.com', { token: 'tok', payment_method_id: 'visa' })
    expect(await screen.findByTestId('ubicacion')).toHaveTextContent('/pago/resultado?codigo=SS-0043')
  })

  it('si el pago se rechaza, se queda en el checkout con el mensaje', async () => {
    compras.crearPedido.mockResolvedValue({ codigo: 'SS-0043', email: 'lucia@ejemplo.com', metodo_pago: 'mercadopago', total: '24000.00' })
    compras.procesarPago.mockResolvedValue({ estado: 'rejected', mensaje: 'El pago fue rechazado. Probá con otra tarjeta u otro medio de pago.' })
    const usuario = userEvent.setup()
    abrir()
    await completarDatos(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    await usuario.click(screen.getByRole('button', { name: /Pagar con Mercado Pago/ }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    await usuario.click(await screen.findByRole('button', { name: 'Brick por 24000' }))
    expect(await screen.findByText(/El pago fue rechazado/)).toBeInTheDocument()
    expect(screen.getByTestId('ubicacion')).toHaveTextContent('/checkout')
  })

  it('sin la Public Key avisa que el pago online no está disponible', async () => {
    vi.stubEnv('VITE_MP_PUBLIC_KEY', '')
    compras.crearPedido.mockResolvedValue({ codigo: 'SS-0043', email: 'lucia@ejemplo.com', metodo_pago: 'mercadopago', total: '24000.00' })
    const usuario = userEvent.setup()
    abrir()
    await completarDatos(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }))
    await usuario.click(screen.getByRole('button', { name: /Pagar con Mercado Pago/ }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    expect(await screen.findByText(/El pago online no está disponible/)).toBeInTheDocument()
  })

  it('con el carrito vacío muestra el estado vacío', () => {
    window.localStorage.clear()
    abrir()
    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
  })
})
