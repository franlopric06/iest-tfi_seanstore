import { createContext } from 'react'

// El carrito se comparte entre el header (contador), el detalle (agregar),
// la página del carrito y el checkout.
const ContextoCarrito = createContext(null)

export default ContextoCarrito
