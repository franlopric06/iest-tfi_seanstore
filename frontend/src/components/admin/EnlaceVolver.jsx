import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

// «Volver» de las pantallas del panel (producto, pedido, pedido a medida):
// regresa a la pantalla anterior, con la misma sección abierta. Si se entró
// directo con el enlace (no hay pantalla anterior), va a esa sección del panel.
const EnlaceVolver = ({ seccion, texto }) => {
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const alTocar = (evento) => {
    if (ubicacion.key === 'default') return
    evento.preventDefault()
    navegar(-1)
  }
  return (
    <Link
      to={`/admin?seccion=${seccion}`}
      onClick={alTocar}
      className="inline-flex min-h-11 items-center gap-2 self-start justify-self-start rounded-marca font-bold text-magenta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
    >
      <ArrowLeft aria-hidden="true" size={18} />
      {texto}
    </Link>
  )
}

export default EnlaceVolver
