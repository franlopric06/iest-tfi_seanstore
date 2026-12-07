// oxlint-disable react/only-export-components -- ayudas de test, no se usa recarga en caliente
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import ProveedorCarrito from '../../src/context/ProveedorCarrito.jsx'

export const DISENO = 'https://x.public.blob.vercel-storage.com/disenos/foto-1.png'

export const itemGuardado = (cambios = {}) => ({
  id: `taza|||${DISENO}`,
  slug: 'taza',
  nombre: 'Taza de cerámica',
  precio: 12000,
  stock: 10,
  talle: null,
  color: 'Negro',
  cantidad: 2,
  disenoUrl: DISENO,
  disenoNombre: 'mi-foto.png',
  nota: '',
  ...cambios,
})

export const guardarCarritoDePrueba = (items) =>
  window.localStorage.setItem('seanstore-carrito', JSON.stringify(items))

const Ubicacion = () => {
  const ubicacion = useLocation()
  return <p data-testid="ubicacion">{ubicacion.pathname + ubicacion.search}</p>
}

// Monta una página con el carrito y el router, en la ruta indicada.
export const montar = (elemento, { ruta = '/', camino = '*' } = {}) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProveedorCarrito>
        <Routes>
          <Route path={camino} element={elemento} />
          <Route path="*" element={null} />
        </Routes>
        <Ubicacion />
      </ProveedorCarrito>
    </MemoryRouter>,
  )
