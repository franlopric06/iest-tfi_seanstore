import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

// Flecha «Volver» de la tienda: regresa a la pantalla anterior. Si se entró
// directo con el enlace (no hay pantalla anterior), va a «a».
const VolverAtras = ({ texto, a = '/' }) => {
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const alTocar = (evento) => {
    if (ubicacion.key === 'default') return
    evento.preventDefault()
    navegar(-1)
  }
  return (
    <Link
      to={a}
      onClick={alTocar}
      className="inline-flex min-h-11 items-center gap-2 self-start rounded-marca font-bold text-magenta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
    >
      <ArrowLeft aria-hidden="true" size={18} />
      {texto}
    </Link>
  )
}

export default VolverAtras
