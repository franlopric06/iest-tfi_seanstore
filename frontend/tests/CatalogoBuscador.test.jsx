import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const api = vi.hoisted(() => ({ obtenerProductos: vi.fn() }))
vi.mock('../src/services/api.js', () => api)

const { default: Catalogo } = await import('../src/pages/tienda/Catalogo.jsx')

const abrir = (ruta = '/catalogo') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/catalogo/:slug" element={<Catalogo />} />
      </Routes>
    </MemoryRouter>,
  )

afterEach(cleanup)

describe('Catálogo · buscador y orden (etapa 2 · RF03)', () => {
  it('busca al enviar y ordena desde Filtrar', async () => {
    api.obtenerProductos.mockResolvedValue([])
    const usuario = userEvent.setup()
    abrir()
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar productos' }), 'taza{Enter}')
    expect(api.obtenerProductos).toHaveBeenLastCalledWith({ buscar: 'taza' })
    expect(await screen.findByText('No encontramos productos con "taza"')).toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: /Filtrar/ }))
    await usuario.click(screen.getByRole('button', { name: 'Menor precio' }))
    expect(screen.getByRole('button', { name: 'Menor precio' })).toHaveAttribute('aria-pressed', 'true')
    expect(api.obtenerProductos).toHaveBeenLastCalledWith({ buscar: 'taza', orden: 'precio_asc' })
  })

  it('combina la categoría de la dirección con la búsqueda', async () => {
    api.obtenerProductos.mockResolvedValue([])
    abrir('/catalogo/tazas-termos?buscar=negra')
    expect(screen.getByRole('searchbox', { name: 'Buscar productos' })).toHaveValue('negra')
    expect(api.obtenerProductos).toHaveBeenLastCalledWith({ categoria: 'tazas-termos', buscar: 'negra' })
  })

  it('filtra «Con descuento» desde Filtrar y se puede quitar', async () => {
    api.obtenerProductos.mockResolvedValue([])
    const usuario = userEvent.setup()
    abrir()
    await usuario.click(screen.getByRole('button', { name: /Filtrar/ }))
    await usuario.click(screen.getByRole('button', { name: 'Con descuento' }))
    expect(api.obtenerProductos).toHaveBeenLastCalledWith({ descuento: true })
    expect(await screen.findByText('Ahora no hay productos con descuento. Mirá todo el catálogo.')).toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Listo' }))
    await usuario.click(screen.getByRole('button', { name: 'Quitar filtro Con descuento' }))
    expect(api.obtenerProductos).toHaveBeenLastCalledWith()
  })

  it('el enlace de la portada abre el catálogo ya filtrado', () => {
    api.obtenerProductos.mockResolvedValue([])
    abrir('/catalogo?descuento=1')
    expect(api.obtenerProductos).toHaveBeenLastCalledWith({ descuento: true })
  })
})
