import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import EnlaceVolver from '../src/components/admin/EnlaceVolver.jsx'

afterEach(cleanup)

const Direccion = () => {
  const { pathname, search } = useLocation()
  return <p data-testid="direccion">{pathname + search}</p>
}

const rutas = (
  <>
    <Routes>
      <Route path="/admin" element={<Link to="/admin/productos/7">Abrir producto</Link>} />
      <Route path="/admin/productos/:id" element={<EnlaceVolver seccion="productos" texto="Volver a productos" />} />
    </Routes>
    <Direccion />
  </>
)

describe('EnlaceVolver', () => {
  it('vuelve a la pantalla anterior, con la sección que estaba abierta', async () => {
    const usuario = userEvent.setup()
    render(<MemoryRouter initialEntries={['/admin?seccion=productos']}>{rutas}</MemoryRouter>)
    await usuario.click(screen.getByRole('link', { name: 'Abrir producto' }))
    await usuario.click(screen.getByRole('link', { name: 'Volver a productos' }))
    expect(screen.getByTestId('direccion')).toHaveTextContent('/admin?seccion=productos')
  })

  it('si se entró directo, va a la sección del panel', async () => {
    const usuario = userEvent.setup()
    render(<MemoryRouter initialEntries={['/admin/productos/7']}>{rutas}</MemoryRouter>)
    await usuario.click(screen.getByRole('link', { name: 'Volver a productos' }))
    expect(screen.getByTestId('direccion')).toHaveTextContent('/admin?seccion=productos')
  })
})
