import { useCallback, useEffect, useMemo, useState } from 'react'
import ContextoCarrito from './contextoCarrito.js'
import {
  agregarItem,
  calcularSubtotal,
  cambiarCantidad,
  contarUnidades,
  guardarCarrito,
  leerCarrito,
  quitarItem,
} from '../utils/carrito.js'

const ProveedorCarrito = ({ children }) => {
  const [items, setItems] = useState(leerCarrito)

  useEffect(() => {
    guardarCarrito(items)
  }, [items])

  const agregar = useCallback((item) => setItems((actuales) => agregarItem(actuales, item)), [])
  const cambiar = useCallback(
    (id, cantidad) => setItems((actuales) => cambiarCantidad(actuales, id, cantidad)),
    [],
  )
  const quitar = useCallback((id) => setItems((actuales) => quitarItem(actuales, id)), [])
  const vaciar = useCallback(() => setItems([]), [])

  const valor = useMemo(
    () => ({
      items,
      unidades: contarUnidades(items),
      subtotal: calcularSubtotal(items),
      agregar,
      cambiar,
      quitar,
      vaciar,
    }),
    [items, agregar, cambiar, quitar, vaciar],
  )

  return <ContextoCarrito.Provider value={valor}>{children}</ContextoCarrito.Provider>
}

export default ProveedorCarrito
