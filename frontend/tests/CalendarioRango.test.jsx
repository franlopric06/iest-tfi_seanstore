import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CalendarioRango from '../src/components/admin/CalendarioRango.jsx'
import textosPanelTienda from '../src/data/textosPanelTienda.js'

const t = textosPanelTienda.balance.calendario

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-30T15:00:00Z'))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const dibujar = (alCambiar = vi.fn()) => {
  render(<CalendarioRango desde="2026-12-01" hasta="2026-12-30" alCambiar={alCambiar} />)
  return alCambiar
}
const dia = (numero, mes = 'diciembre') => screen.getByRole('button', { name: `${numero} de ${mes}` })

describe('CalendarioRango · calendario propio del balance', () => {
  it('muestra el mes, marca los extremos y apaga los días futuros', () => {
    dibujar()
    expect(screen.getByText('diciembre 2026')).toBeInTheDocument()
    expect(dia(1)).toHaveAttribute('aria-pressed', 'true')
    expect(dia(30)).toHaveAttribute('aria-pressed', 'true')
    expect(dia(15)).toHaveClass('bg-magenta/12')
    expect(dia(31)).toBeDisabled()
    expect(screen.getByRole('button', { name: t.mesSiguiente })).toBeDisabled()
  })

  it('con dos toques arma el rango, aunque se toque primero el día más nuevo', () => {
    const alCambiar = dibujar()
    fireEvent.click(dia(20))
    expect(alCambiar).not.toHaveBeenCalled()
    expect(screen.getByText(t.elegiUltimo)).toBeInTheDocument()
    fireEvent.click(dia(5))
    expect(alCambiar).toHaveBeenCalledWith({ desde: '2026-12-05', hasta: '2026-12-20' })
  })

  it('pasa al mes anterior y deja elegir días de noviembre', () => {
    const alCambiar = dibujar()
    fireEvent.click(screen.getByRole('button', { name: t.mesAnterior }))
    expect(screen.getByText('noviembre 2026')).toBeInTheDocument()
    fireEvent.click(dia(10, 'noviembre'))
    fireEvent.click(dia(12, 'noviembre'))
    expect(alCambiar).toHaveBeenCalledWith({ desde: '2026-11-10', hasta: '2026-11-12' })
  })

  it('con las flechas del teclado se mueve entre los días', () => {
    dibujar()
    dia(30).focus()
    fireEvent.keyDown(dia(30), { key: 'ArrowUp' })
    expect(dia(23)).toHaveFocus()
    fireEvent.keyDown(dia(23), { key: 'ArrowLeft' })
    expect(dia(22)).toHaveFocus()
  })
})
