import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DISENO, montar } from './ayudas/compra.jsx'

const compras = vi.hoisted(() => ({ subirDiseno: vi.fn() }))
vi.mock('../src/services/compras.js', () => compras)

const { default: CompraProducto } = await import('../src/components/compra/CompraProducto.jsx')
const { default: EnlaceCarrito } = await import('../src/components/compra/EnlaceCarrito.jsx')

const remera = {
  slug: 'remera',
  nombre: 'Remera',
  precio: '16000.00',
  stock: 8,
  colores: ['Blanco', 'Negro'],
  talles: ['S', 'M'],
  fotos: [{ url: '/img/remera.webp', alt: 'Remera' }],
}

const archivo = (tipo = 'image/png', bytes = 10) => new File([new Uint8Array(bytes)], 'mi-foto.png', { type: tipo })

const pantalla = (producto = remera) =>
  montar(
    <>
      <EnlaceCarrito />
      <CompraProducto producto={producto} />
    </>,
  )

beforeEach(() => {
  compras.subirDiseno.mockReset().mockResolvedValue({ url: DISENO })
  URL.createObjectURL = vi.fn(() => 'blob:vista')
  URL.revokeObjectURL = vi.fn()
  vi.stubEnv('VITE_WHATSAPP', '543837123456')
})
afterEach(() => {
  cleanup()
  window.localStorage.clear()
  vi.unstubAllEnvs()
})

describe('Detalle · "Tengo mi diseño" (etapa 2 · RF06, RF11)', () => {
  it('sube el diseño y agrega al carrito con talle, color y nota', async () => {
    const usuario = userEvent.setup()
    pantalla()

    await usuario.click(screen.getByRole('button', { name: /Tengo mi diseño/ }))
    const agregar = screen.getByRole('button', { name: 'Agregar al carrito' })
    expect(agregar).toBeDisabled()
    expect(screen.getByText('Subí tu diseño para continuar')).toBeInTheDocument()

    await usuario.upload(screen.getByLabelText(/Tocá para elegir tu imagen/), archivo())
    expect(await screen.findByRole('img', { name: 'Vista previa de tu diseño' })).toBeInTheDocument()
    expect(compras.subirDiseno).toHaveBeenCalledTimes(1)

    await usuario.click(screen.getByRole('button', { name: 'Negro' }))
    await usuario.click(screen.getByRole('button', { name: 'M' }))
    await usuario.type(screen.getByLabelText('Indicaciones para el diseño (opcional)'), 'Centrado')
    await usuario.click(agregar)

    expect(await screen.findByText('¡Listo! Lo agregamos a tu carrito.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver carrito (1 productos)' })).toBeInTheDocument()
    const [guardado] = JSON.parse(window.localStorage.getItem('seanstore-carrito'))
    expect(guardado).toMatchObject({ slug: 'remera', talle: 'M', color: 'Negro', cantidad: 1, disenoUrl: DISENO, nota: 'Centrado', precio: 16000 })
  })

  it('no sube archivos que no son PNG ni JPG', async () => {
    const usuario = userEvent.setup({ applyAccept: false })
    pantalla()
    await usuario.click(screen.getByRole('button', { name: /Tengo mi diseño/ }))
    await usuario.upload(screen.getByLabelText(/Tocá para elegir tu imagen/), archivo('application/pdf'))

    expect(await screen.findByText('Tu diseño tiene que ser una imagen PNG o JPG.')).toBeInTheDocument()
    expect(compras.subirDiseno).not.toHaveBeenCalled()
  })

  it('muestra el error del servidor si la subida falla', async () => {
    compras.subirDiseno.mockRejectedValue(new Error('Tu diseño pesa más de 4 MB.'))
    const usuario = userEvent.setup()
    pantalla()
    await usuario.click(screen.getByRole('button', { name: /Tengo mi diseño/ }))
    await usuario.upload(screen.getByLabelText(/Tocá para elegir tu imagen/), archivo())
    await waitFor(() => expect(screen.getByText('Tu diseño pesa más de 4 MB.')).toBeInTheDocument())
  })

  it('sin stock no ofrece comprar online: solo la consulta por WhatsApp', () => {
    pantalla({ ...remera, stock: 0 })
    expect(screen.queryByRole('button', { name: /Tengo mi diseño/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Consultar por WhatsApp' })).toBeInTheDocument()
  })

  it('sin precio cargado tampoco se compra online', () => {
    pantalla({ ...remera, precio: null })
    expect(screen.queryByRole('button', { name: /Tengo mi diseño/ })).not.toBeInTheDocument()
  })
})
