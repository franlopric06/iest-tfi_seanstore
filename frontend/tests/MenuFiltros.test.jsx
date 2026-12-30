import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MenuFiltros from '../src/components/comunes/MenuFiltros.jsx'

afterEach(cleanup)

const montar = (alCambiar = vi.fn(), activos = 0) =>
  render(
    <MemoryRouter>
      <MenuFiltros
        activos={activos}
        secciones={[{ id: 'estado', titulo: 'Estado', valor: 'todos', alCambiar, opciones: [
          { valor: 'todos', texto: 'Todos' },
          { valor: 'ocultos', texto: 'Solo ocultos' },
        ] }]}
      />
    </MemoryRouter>,
  )

describe('Botón Filtrar con desplegable propio', () => {
  it('arranca cerrado y al abrir muestra las opciones con la elegida marcada', async () => {
    const usuario = userEvent.setup()
    montar()
    const boton = screen.getByRole('button', { name: 'Filtrar' })
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Todos' })).not.toBeInTheDocument()

    await usuario.click(boton)
    expect(boton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveClass('bg-magenta')
  })

  it('aplica la opción al tocarla y se cierra con Listo o con Escape', async () => {
    const alCambiar = vi.fn()
    const usuario = userEvent.setup()
    montar(alCambiar)
    await usuario.click(screen.getByRole('button', { name: 'Filtrar' }))
    await usuario.click(screen.getByRole('button', { name: 'Solo ocultos' }))
    expect(alCambiar).toHaveBeenCalledWith('ocultos')

    await usuario.click(screen.getByRole('button', { name: 'Listo' }))
    expect(screen.queryByRole('button', { name: 'Solo ocultos' })).not.toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Filtrar' }))
    await usuario.keyboard('{Escape}')
    expect(screen.queryByRole('button', { name: 'Solo ocultos' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filtrar' })).toHaveFocus()
  })

  it('muestra en el botón cuántos filtros hay puestos', () => {
    montar(vi.fn(), 2)
    expect(screen.getByRole('button', { name: /^Filtrar.*Filtros puestos:\s*2/ })).toBeInTheDocument()
  })
})
