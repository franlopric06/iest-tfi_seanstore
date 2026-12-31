import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { elegirOpcion } from './ayudas/listaDesplegable.js'

const api = vi.hoisted(() => ({ obtenerOfertasAdmin: vi.fn(), obtenerProductosAdmin: vi.fn(), guardarOfertas: vi.fn(), obtenerOfertas: vi.fn() }))
vi.mock('../src/services/api.js', () => api)

const { default: GestionOfertas } = await import('../src/components/admin/GestionOfertas.jsx')
const { default: SeccionOfertas } = await import('../src/components/tienda/SeccionOfertas.jsx')

const productos = [
  { id: 1, nombre: 'Taza', precio: '12000.00', precio_final: '9600.00', descuento: 20, activo: true, foto: null },
  { id: 2, nombre: 'Remera', precio: '18500.00', precio_final: '18500.00', descuento: 0, activo: true, foto: null },
  { id: 3, nombre: 'Buzo', precio: '32000.00', precio_final: '28800.00', descuento: 10, activo: true, foto: null },
]

// La animación al aparecer en pantalla usa IntersectionObserver, que jsdom no trae.
class ObservadorFalso {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', ObservadorFalso)
  vi.stubGlobal('ResizeObserver', ObservadorFalso)
  // El carrusel pregunta por el tamaño de pantalla con matchMedia.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }))
  Object.values(api).forEach((funcion) => funcion.mockReset())
  api.obtenerProductosAdmin.mockResolvedValue(productos)
  api.obtenerOfertasAdmin.mockResolvedValue({ titulo: 'Ofertas', bajada: null, visible: false, productos: [] })
  api.guardarOfertas.mockResolvedValue({})
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Panel · Ofertas', () => {
  it('arma la sección: título, productos con descuento, orden, y la guarda visible', async () => {
    const usuario = userEvent.setup()
    render(<GestionOfertas />)
    const titulo = await screen.findByLabelText('Título de la sección')
    expect(screen.getByText('Oculta: en la tienda no aparece')).toBeInTheDocument()

    await usuario.clear(titulo)
    await usuario.type(titulo, 'Ofertas por el Día de Reyes')
    await usuario.click(screen.getByRole('button', { name: 'Agregar todos los que tienen descuento' }))
    await elegirOpcion(usuario, 'Agregar un producto', 'Remera')
    await usuario.click(screen.getByRole('button', { name: 'Agregar' }))
    await usuario.click(screen.getByRole('button', { name: 'Subir Remera' }))
    await usuario.click(screen.getByLabelText('Mostrar la sección en la tienda'))
    expect(screen.getByText('Se ve en la portada')).toBeInTheDocument()

    // Orden: Taza, Remera (subida un lugar), Buzo.
    const filas = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(filas.map((fila) => fila.querySelector('strong').textContent)).toEqual(['Taza', 'Remera', 'Buzo'])
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(api.guardarOfertas).toHaveBeenCalledWith({ titulo: 'Ofertas por el Día de Reyes', bajada: '', visible: true, productos: [1, 2, 3] })
    expect(await screen.findByRole('status')).toHaveTextContent('quedó guardada')
  })

  it('quitar un producto lo saca de la lista', async () => {
    api.obtenerOfertasAdmin.mockResolvedValue({ titulo: 'Novedades', bajada: '', visible: true, productos: [{ id: 2 }] })
    const usuario = userEvent.setup()
    render(<GestionOfertas />)
    await usuario.click(await screen.findByRole('button', { name: 'Quitar Remera de la sección' }))
    expect(screen.getByText(/Todavía no agregaste productos/)).toBeInTheDocument()
    expect(screen.getByText('Sin productos: en la tienda no aparece')).toBeInTheDocument()
  })

  it('si el servidor rechaza, muestra el motivo', async () => {
    api.guardarOfertas.mockRejectedValue(new Error('El título tiene que tener entre 2 y 60 letras.'))
    const usuario = userEvent.setup()
    render(<GestionOfertas />)
    await usuario.click(await screen.findByRole('button', { name: 'Guardar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('entre 2 y 60 letras')
  })
})

describe('Portada · sección de ofertas', () => {
  const armar = () => render(<MemoryRouter><SeccionOfertas /></MemoryRouter>)

  it('visible: muestra el título, el texto y las tarjetas con descuento', async () => {
    api.obtenerOfertas.mockResolvedValue({
      visible: true,
      titulo: 'Ofertas por el Día de Reyes',
      bajada: 'Hasta el 6 de enero',
      productos: [{ slug: 'taza', nombre: 'Taza', precio: '9600.00', precio_anterior: '12000.00', descuento: 20, descuento_hasta: '2027-01-06', stock: 3, foto: null, fotos: [] }],
    })
    armar()
    expect(await screen.findByRole('heading', { level: 2, name: 'Ofertas por el Día de Reyes' })).toBeInTheDocument()
    expect(screen.getByText('Hasta el 6 de enero')).toBeInTheDocument()
    expect(screen.getByText('$ 12.000')).toBeInTheDocument()
    expect(screen.getByText('$ 9.600')).toBeInTheDocument()
    expect(screen.getByText('Hasta el 06/01')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ver todo con descuento/ })).toHaveAttribute('href', '/catalogo?descuento=1')
    expect(screen.getByRole('button', { name: 'Siguientes de Ofertas por el Día de Reyes' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anteriores de Ofertas por el Día de Reyes' })).toBeDisabled()
  })

  it('oculta: no muestra nada', async () => {
    api.obtenerOfertas.mockResolvedValue({ visible: false })
    const { container } = armar()
    await vi.waitFor(() => expect(api.obtenerOfertas).toHaveBeenCalled())
    expect(container).toBeEmptyDOMElement()
  })
})
