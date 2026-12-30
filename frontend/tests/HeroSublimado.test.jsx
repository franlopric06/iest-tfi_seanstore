import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import HeroSublimado from '../src/components/tienda/HeroSublimado.jsx'
import textos from '../src/data/textos.js'

const estadoMovimiento = vi.hoisted(() => ({ reducido: false }))

vi.mock('motion/react', async (importOriginal) => {
  const real = await importOriginal()
  return {
    ...real,
    useReducedMotion: () => estadoMovimiento.reducido,
  }
})

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.useRealTimers()
  estadoMovimiento.reducido = false
})

const chip = (indice) => screen.getByRole('button', { name: textos.hero.chips[indice] })

describe('HeroSublimado · portada con las cuatro remeras girando', () => {
  it('R1 · se dibuja con el título, la bajada, los chips, los botones y el aro de remeras', () => {
    vi.stubEnv('VITE_WHATSAPP', '5493851234567')
    render(<HeroSublimado />)

    expect(screen.getByRole('heading', { level: 1, name: textos.hero.titulo })).toBeInTheDocument()
    expect(screen.getByText(textos.hero.bajada)).toBeInTheDocument()
    textos.hero.chips.forEach((_, indice) => expect(chip(indice)).toBeInTheDocument())

    const verCatalogo = screen.getByRole('link', { name: textos.hero.botones.verCatalogo })
    expect(verCatalogo).toHaveAttribute('href', '/catalogo')

    const pedirPresupuesto = screen.getByRole('link', { name: textos.hero.botones.pedirPresupuesto })
    expect(pedirPresupuesto).toHaveAttribute(
      'href',
      `https://wa.me/5493851234567?text=${encodeURIComponent(textos.hero.botones.mensajePresupuesto)}`
    )

    expect(screen.getByRole('img', { name: textos.hero.aro.descripcion })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: textos.hero.aro.pausar })).toBeInTheDocument()
  })

  it('R2 · al tocar un chip esa remera viene al frente, el chip se marca y el aro se pausa', async () => {
    render(<HeroSublimado />)
    expect(chip(0)).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(chip(2))
    expect(await screen.findByRole('button', { name: textos.hero.aro.girar })).toBeInTheDocument()
    await vi.waitFor(() => expect(chip(2)).toHaveAttribute('aria-pressed', 'true'))
    expect(chip(2)).toHaveClass('bg-magenta')
    expect(chip(0)).toHaveAttribute('aria-pressed', 'false')
  })

  it('R3 · con las flechas del teclado se pasa a la remera siguiente', async () => {
    render(<HeroSublimado />)
    fireEvent.keyDown(screen.getByRole('img', { name: textos.hero.aro.descripcion }), { key: 'ArrowRight' })
    await vi.waitFor(() => expect(chip(1)).toHaveAttribute('aria-pressed', 'true'))
  })

  it('R4 · el botón Pausar cambia a Girar y vuelve', () => {
    render(<HeroSublimado />)
    fireEvent.click(screen.getByRole('button', { name: textos.hero.aro.pausar }))
    fireEvent.click(screen.getByRole('button', { name: textos.hero.aro.girar }))
    expect(screen.getByRole('button', { name: textos.hero.aro.pausar })).toBeInTheDocument()
  })

  it('R16 · con movimiento reducido el aro no gira solo y no muestra el botón de pausa', async () => {
    estadoMovimiento.reducido = true
    vi.useFakeTimers()
    render(<HeroSublimado />)

    expect(chip(0)).toHaveClass('bg-magenta')
    expect(screen.queryByRole('button', { name: textos.hero.aro.pausar })).not.toBeInTheDocument()

    await act(async () => {
      vi.advanceTimersByTime(4000)
    })

    expect(chip(0)).toHaveClass('bg-magenta')
    expect(chip(1)).not.toHaveClass('bg-magenta')
  })
})
