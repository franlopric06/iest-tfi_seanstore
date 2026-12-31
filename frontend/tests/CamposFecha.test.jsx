import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CamposFecha from '../src/components/admin/CamposFecha.jsx'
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
  render(<CamposFecha desde="2026-12-01" hasta="2026-12-20" alCambiar={alCambiar} />)
  return alCambiar
}
const campo = (nombre) => screen.getByRole('button', { name: new RegExp(`"${nombre}"`) })
const dia = (numero, mes = 'diciembre') => screen.getByRole('button', { name: `${numero} de ${mes}` })

describe('CamposFecha · Desde y Hasta con calendario propio', () => {
  it('muestra los dos campos con la fecha y sin calendario abierto', () => {
    dibujar()
    expect(campo(t.desde)).toHaveTextContent('01/12/2026')
    expect(campo(t.hasta)).toHaveTextContent('20/12/2026')
    expect(screen.queryByText('diciembre 2026')).not.toBeInTheDocument()
  })

  it('al tocar «Desde» abre su calendario y al elegir un día lo cambia y lo cierra', () => {
    const alCambiar = dibujar()
    fireEvent.click(campo(t.desde))
    expect(campo(t.desde)).toHaveAttribute('aria-expanded', 'true')
    expect(dia(1)).toHaveAttribute('aria-pressed', 'true')
    expect(dia(10)).toHaveClass('bg-magenta/12')
    // «Desde» no puede pasar a «Hasta».
    expect(dia(21)).toBeDisabled()
    fireEvent.click(dia(5))
    expect(alCambiar).toHaveBeenCalledWith({ desde: '2026-12-05', hasta: '2026-12-20' })
    expect(screen.queryByText('diciembre 2026')).not.toBeInTheDocument()
  })

  it('«Hasta» no deja elegir días antes de «Desde» ni futuros', () => {
    const alCambiar = dibujar()
    fireEvent.click(campo(t.hasta))
    // «Desde» es el 1/12: no se puede ir a noviembre.
    expect(screen.getByRole('button', { name: t.mesAnterior })).toBeDisabled()
    expect(screen.getByRole('button', { name: t.mesSiguiente })).toBeDisabled()
    expect(dia(31)).toBeDisabled()
    fireEvent.click(dia(28))
    expect(alCambiar).toHaveBeenCalledWith({ desde: '2026-12-01', hasta: '2026-12-28' })
  })

  it('con las flechas del teclado se mueve entre los días', () => {
    dibujar()
    fireEvent.click(campo(t.hasta))
    dia(20).focus()
    fireEvent.keyDown(dia(20), { key: 'ArrowUp' })
    expect(dia(13)).toHaveFocus()
    fireEvent.keyDown(dia(13), { key: 'ArrowRight' })
    expect(dia(14)).toHaveFocus()
  })
})
