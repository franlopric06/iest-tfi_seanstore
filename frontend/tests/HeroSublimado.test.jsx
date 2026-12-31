import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import HeroSublimado from '../src/components/tienda/HeroSublimado.jsx'
import textos from '../src/data/textos.js'

const estadoMovimiento = vi.hoisted(() => ({ reducido: false }))

vi.mock('motion/react', async (importOriginal) => {
  const real = await importOriginal()
  return { ...real, useReducedMotion: () => estadoMovimiento.reducido }
})

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  estadoMovimiento.reducido = false
})

const t = textos.hero.telefonos
const Ruta = () => {
  const { pathname, search } = useLocation()
  return <p data-testid="ruta">{pathname + search}</p>
}
const armar = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<HeroSublimado />} />
        <Route path="*" element={<Ruta />} />
      </Routes>
    </MemoryRouter>
  )
const aro = () => screen.getByRole('group', { name: t.descripcion })
const telefono = (nombre) => screen.getByRole('link', { name: `Ver ${nombre.toLowerCase()}` })

describe('HeroSublimado · portada con el aro de teléfonos', () => {
  it('R1 · tiene el título, la bajada, los dos botones y un teléfono por producto, sin botones de pausa ni chips', () => {
    vi.stubEnv('VITE_WHATSAPP', '5493851234567')
    armar()
    expect(screen.getByRole('heading', { level: 1, name: textos.hero.titulo })).toBeInTheDocument()
    expect(screen.getByText(textos.hero.bajada)).toHaveClass('hidden', 'md:block')
    expect(screen.getByRole('link', { name: textos.hero.botones.verCatalogo })).toHaveAttribute('href', '/catalogo')
    expect(screen.getByRole('link', { name: textos.hero.botones.pedirPresupuesto })).toHaveAttribute(
      'href',
      `https://wa.me/5493851234567?text=${encodeURIComponent(textos.hero.botones.mensajePresupuesto)}`
    )
    t.productos.forEach((producto) => expect(telefono(producto.nombre)).toBeInTheDocument())
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('R2 · cada teléfono muestra la foto y lleva a su categoría mostrando solo ese producto', () => {
    armar()
    const termos = telefono('Termos')
    expect(termos).toHaveAttribute('href', '/catalogo/tazas-termos?buscar=termo')
    expect(termos.querySelector('img')).toHaveAttribute('src', '/img/hero/termo.webp')
    expect(termos).toHaveTextContent('Termos')
    expect(telefono('Canilleras')).toHaveAttribute('href', '/catalogo/deportes?buscar=canilleras')
  })

  it('R3 · un toque (sin arrastrar) sobre un teléfono lleva a ese producto', () => {
    armar()
    const remeras = telefono('Remeras')
    document.elementFromPoint = vi.fn(() => remeras)
    fireEvent.pointerDown(aro(), { clientX: 100, clientY: 100 })
    fireEvent.pointerUp(aro(), { clientX: 102, clientY: 100 })
    expect(screen.getByTestId('ruta')).toHaveTextContent('/catalogo/indumentaria?buscar=remera')
  })

  it('R4 · si se arrastra no navega: solo gira', () => {
    armar()
    document.elementFromPoint = vi.fn(() => telefono('Tazas'))
    fireEvent.pointerDown(aro(), { clientX: 100, clientY: 100 })
    fireEvent.pointerMove(aro(), { clientX: 180, clientY: 100 })
    fireEvent.pointerUp(aro(), { clientX: 180, clientY: 100 })
    expect(screen.queryByTestId('ruta')).not.toBeInTheDocument()
  })

  it('R5 · con el teclado (Enter sobre un teléfono) también lleva al producto', () => {
    armar()
    fireEvent.click(telefono('Llaveros'), { detail: 0 })
    expect(screen.getByTestId('ruta')).toHaveTextContent('/catalogo/accesorios?buscar=llavero')
  })

  it('R16 · con movimiento reducido el aro no gira solo', async () => {
    estadoMovimiento.reducido = true
    armar()
    const giro = aro().lastElementChild
    const antes = giro.style.transform
    await act(() => new Promise((listo) => setTimeout(listo, 120)))
    expect(giro.style.transform).toBe(antes)
  })
})
