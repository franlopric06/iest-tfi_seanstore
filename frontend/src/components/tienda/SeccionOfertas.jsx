import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import TarjetaProducto from './TarjetaProducto.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerOfertas } from '../../services/api.js'
import textos from '../../data/textos.js'

// Sección de ofertas de la portada (la arma el negocio en Panel → Ofertas,
// con el título que quiera: «Ofertas por el Día de Reyes», «Novedades»…).
// Es opcional: mientras carga, si falla, si está oculta o si no tiene
// productos, no se muestra nada (la portada sigue igual que siempre).
const SeccionOfertas = () => {
  const quieto = useReducedMotion()
  const { datos } = useObtenerDatos(obtenerOfertas)
  if (!datos?.visible || !datos.productos?.length) return null

  return (
    <motion.section
      aria-labelledby="titulo-ofertas"
      initial={quieto ? false : { y: 16, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="bg-linear-to-b from-magenta/8 to-transparent"
    >
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-6">
          <div className="grid gap-1">
            <div className="relative self-start pb-2.5">
              <span aria-hidden="true" className="absolute bottom-0 left-0 h-1.5 w-22 bg-magenta md:h-2 md:w-30" />
              <h2 id="titulo-ofertas" className="font-titulos text-3xl md:text-4xl">{datos.titulo}</h2>
            </div>
            {datos.bajada && <p className="text-grafito md:text-lg">{datos.bajada}</p>}
          </div>
          <Link
            to="/catalogo?descuento=1"
            className="flex min-h-11 items-center rounded-marca bg-white px-4 font-titulos text-sm text-violeta shadow-tarjeta transition-colors hover:bg-gris-claro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
          >
            {textos.ofertas.verDescuentos}
            <span aria-hidden="true" className="text-magenta">&nbsp;›</span>
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {datos.productos.map((producto) => (
            <li key={producto.slug}>
              <TarjetaProducto producto={producto} />
            </li>
          ))}
        </ul>
      </div>
    </motion.section>
  )
}

export default SeccionOfertas
