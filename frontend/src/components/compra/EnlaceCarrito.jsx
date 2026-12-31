import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import useCarrito from '../../hooks/useCarrito.js'
import textosCompra from '../../data/textosCompra.js'

// Ícono del carrito en el header, con la cantidad de productos.
const EnlaceCarrito = () => {
  const { unidades } = useCarrito()
  return (
    <Link
      to="/carrito"
      aria-label={textosCompra.carrito.enlaceAccesible.replace('{cantidad}', unidades)}
      className="relative grid size-11 shrink-0 place-items-center rounded-marca text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 focus-visible:ring-offset-violeta"
    >
      <ShoppingBag aria-hidden="true" size={26} />
      {unidades > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-etiqueta bg-amarillo px-1 text-xs font-extrabold text-violeta"
        >
          {unidades > 99 ? '99+' : unidades}
        </span>
      )}
    </Link>
  )
}

export default EnlaceCarrito
