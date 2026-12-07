import { useContext } from 'react'
import ContextoCarrito from '../context/contextoCarrito.js'

// Fuera del proveedor (por ejemplo en un test de un componente suelto) devuelve
// un carrito vacío que no hace nada, en vez de romper.
const VACIO = {
  items: [],
  unidades: 0,
  subtotal: 0,
  agregar: () => {},
  cambiar: () => {},
  quitar: () => {},
  vaciar: () => {},
}

const useCarrito = () => useContext(ContextoCarrito) ?? VACIO

export default useCarrito
