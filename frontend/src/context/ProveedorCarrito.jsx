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
import { duenoActual, guardarDueno, hayQueVaciar, leerDueno } from '../utils/duenoCarrito.js'
import { EVENTO_CLIENTE } from '../utils/sesionCliente.js'

// Revisa si cambió quién usa la tienda y, si corresponde, vacía el carrito.
const revisarDueno = () => {
  const nuevo = duenoActual()
  const vaciar = hayQueVaciar(leerDueno(), nuevo)
  guardarDueno(nuevo)
  return vaciar
}

const ProveedorCarrito = ({ children }) => {
  // Al abrir la tienda: si el carrito guardado era de otra persona, arranca vacío.
  const [items, setItems] = useState(() => (revisarDueno() ? [] : leerCarrito()))

  useEffect(() => {
    guardarCarrito(items)
  }, [items])

  // Al ingresar o salir (cliente o administrador), el carrito no pasa a otra persona.
  useEffect(() => {
    const alCambiarSesion = () => {
      if (revisarDueno()) setItems([])
    }
    window.addEventListener(EVENTO_CLIENTE, alCambiarSesion)
    window.addEventListener('sesion-cambiada', alCambiarSesion)
    return () => {
      window.removeEventListener(EVENTO_CLIENTE, alCambiarSesion)
      window.removeEventListener('sesion-cambiada', alCambiarSesion)
    }
  }, [])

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
