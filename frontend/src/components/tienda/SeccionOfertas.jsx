import SeccionFila from './SeccionFila.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerOfertas } from '../../services/api.js'
import textos from '../../data/textos.js'

// Sección de ofertas de la portada (la arma el negocio en Panel → Ofertas,
// con el título que quiera: «Ofertas por el Día de Reyes», «Novedades»…).
// Es opcional: mientras carga, si falla, si está oculta o si no tiene
// productos, no se muestra nada (la portada sigue igual que siempre).
const SeccionOfertas = () => {
  const { datos } = useObtenerDatos(obtenerOfertas)
  if (!datos?.visible || !datos.productos?.length) return null

  return (
    // Empieza por debajo de la cinta (-mt), así el rosado sigue la diagonal
    // y no queda un corte recto en la esquina.
    <div className="-mt-16 bg-linear-to-b from-magenta/8 to-transparent pt-16">
      <SeccionFila
        id="titulo-ofertas"
        titulo={datos.titulo}
        bajada={datos.bajada}
        raya="magenta"
        enlace={{ to: '/catalogo?descuento=1', texto: textos.ofertas.verDescuentos }}
        productos={datos.productos}
      />
    </div>
  )
}

export default SeccionOfertas
