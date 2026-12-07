import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DISENO, montar } from './ayudas/compra.jsx'

const compras = vi.hoisted(() => ({ subirDiseno: vi.fn() }))
vi.mock('../src/services/compras.js', () => compras)

const { default: CompraProducto } = await import('../src/components/compra/CompraProducto.jsx')
const { default: EnlaceCarrito } = await import('../src/components/compra/EnlaceCarrito.jsx')

// Producto personalizable: el cliente sube su diseño.
const remera = {
  slug: 'remera-personalizada',
  nombre: 'Remera personalizada',
  precio: '16000.00',
  stock: 8,
  personalizable: true,
  colores: ['Blanco', 'Negro'],
  talles: ['S', 'M'],
  fotos: [{ url: '/img/remera.webp', alt: 'Remera' }],
}

// Producto con diseño del catálogo y stock por color y talle.
const remeraDiseno = {
  slug: 'remera-letras-de-tinogasta',
  nombre: 'Remera Letras de Tinogasta',
  precio: '18000.00',
  stock: 4,
  personalizable: false,
  colores: ['Blanco', 'Negro'],
  talles: ['S', 'M'],
  fotos: [{ url: '/img/letras.webp', alt: 'Remera con las letras de Tinogasta' }],
  variantes: [
    { color: 'Blanco', talle: 'S', stock: 3 },
    { color: 'Blanco', talle: 'M', stock: 0 },
    { color: 'Negro', talle: 'S', stock: 1 },
    { color: 'Negro', talle: 'M', stock: 0 },
  ],
}

const archivo = (tipo = 'image/png', bytes = 10) => new File([new Uint8Array(bytes)], 'mi-foto.png', { type: tipo })

const pantalla = (producto = remera) =>
  montar(
    <>
      <EnlaceCarrito />
      <CompraProducto producto={producto} />
    </>,
  )

const carritoGuardado = () => JSON.parse(window.localStorage.getItem('seanstore-carrito'))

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

describe('Detalle · producto personalizable (etapa 2 · RF06, RF11)', () => {
  it('sube el diseño y agrega al carrito con talle, color y nota', async () => {
    const usuario = userEvent.setup()
    pantalla()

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
    const [guardado] = carritoGuardado()
    expect(guardado).toMatchObject({ slug: 'remera-personalizada', talle: 'M', color: 'Negro', cantidad: 1, disenoUrl: DISENO, nota: 'Centrado', precio: 16000 })
  })

  it('no sube archivos que no son PNG ni JPG', async () => {
    const usuario = userEvent.setup({ applyAccept: false })
    pantalla()
    await usuario.upload(screen.getByLabelText(/Tocá para elegir tu imagen/), archivo('application/pdf'))

    expect(await screen.findByText('Tu diseño tiene que ser una imagen PNG o JPG.')).toBeInTheDocument()
    expect(compras.subirDiseno).not.toHaveBeenCalled()
  })

  it('muestra el error del servidor si la subida falla', async () => {
    compras.subirDiseno.mockRejectedValue(new Error('Tu diseño pesa más de 4 MB.'))
    const usuario = userEvent.setup()
    pantalla()
    await usuario.upload(screen.getByLabelText(/Tocá para elegir tu imagen/), archivo())
    await waitFor(() => expect(screen.getByText('Tu diseño pesa más de 4 MB.')).toBeInTheDocument())
  })

  it('el que no tiene diseño abre la consulta por WhatsApp', async () => {
    const usuario = userEvent.setup()
    pantalla()
    const abrir = screen.getByRole('button', { name: /No tenés diseño/ })
    expect(abrir).toHaveAttribute('aria-expanded', 'false')
    await usuario.click(abrir)
    expect(screen.getByLabelText('Contanos tu idea (opcional)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pedir por WhatsApp' })).toBeInTheDocument()
  })

  it('sin stock no ofrece comprar online: solo la consulta por WhatsApp', () => {
    pantalla({ ...remera, stock: 0 })
    expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Consultar por WhatsApp' })).toBeInTheDocument()
  })

  it('sin precio cargado tampoco se compra online', () => {
    pantalla({ ...remera, precio: null })
    expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).not.toBeInTheDocument()
  })
})

describe('Detalle · producto con diseño del catálogo (etapa 2)', () => {
  it('se agrega directo al carrito, sin subir nada', async () => {
    const usuario = userEvent.setup()
    pantalla(remeraDiseno)

    expect(screen.queryByLabelText(/Tocá para elegir tu imagen/)).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Blanco' }))
    await usuario.click(screen.getByRole('button', { name: 'S' }))
    await usuario.click(screen.getByRole('button', { name: 'Agregar al carrito' }))

    expect(await screen.findByText('¡Listo! Lo agregamos a tu carrito.')).toBeInTheDocument()
    const [guardado] = carritoGuardado()
    expect(guardado).toMatchObject({ slug: 'remera-letras-de-tinogasta', color: 'Blanco', talle: 'S', disenoUrl: null, stock: 3 })
  })

  it('tacha el talle que no tiene stock en ningún color', () => {
    pantalla(remeraDiseno)
    expect(screen.getByRole('button', { name: 'M (sin stock)' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'S' })).toBeEnabled()
  })

  it('con un color elegido, tacha los talles que no hay en ese color', async () => {
    const usuario = userEvent.setup()
    pantalla({ ...remeraDiseno, variantes: [...remeraDiseno.variantes.slice(0, 3), { color: 'Negro', talle: 'M', stock: 2 }] })
    expect(screen.getByRole('button', { name: 'M' })).toBeEnabled()
    await usuario.click(screen.getByRole('button', { name: 'Blanco' }))
    expect(screen.getByRole('button', { name: 'M (sin stock)' })).toBeDisabled()
  })

  it('avisa cuántas quedan y no deja pedir más de las que hay', async () => {
    const usuario = userEvent.setup()
    pantalla(remeraDiseno)
    await usuario.click(screen.getByRole('button', { name: 'Negro' }))
    await usuario.click(screen.getByRole('button', { name: 'S' }))

    expect(screen.getByText('Quedan 1')).toBeInTheDocument()
    await usuario.clear(screen.getByLabelText('Cantidad'))
    await usuario.type(screen.getByLabelText('Cantidad'), '5')
    await usuario.tab()
    expect(screen.getByLabelText('Cantidad')).toHaveValue(1)
  })

  it('ofrece consultar por otro diseño', async () => {
    const usuario = userEvent.setup()
    pantalla(remeraDiseno)
    await usuario.click(screen.getByRole('button', { name: /Consultanos/ }))
    expect(screen.getByRole('button', { name: 'Pedir por WhatsApp' })).toBeInTheDocument()
  })
})
