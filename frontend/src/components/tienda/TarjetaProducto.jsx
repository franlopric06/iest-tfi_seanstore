import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PrecioProducto from './PrecioProducto.jsx'
import { tieneDescuento } from '../../utils/descuento.js'
import textosCompra from '../../data/textosCompra.js'
import Estrellas from '../resenas/Estrellas.jsx'
import FotosTarjeta from './FotosTarjeta.jsx'
import textos from '../../data/textos.js'

const PasadaTinta = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex w-1/2 gap-2.5 -skew-x-12 -translate-x-[130%] opacity-85 transition-transform duration-500 ease-out group-hover:translate-x-[300%]">
    <span className="flex-1 basis-2/5 bg-magenta" />
    <span className="flex-1 basis-2/5 bg-violeta" />
    <span className="flex-1 basis-1/5 bg-amarillo opacity-90" />
  </span>
)

const FLECHA =
  'pointer-events-auto hidden size-9 place-items-center rounded-marca bg-white/90 text-violeta shadow-tarjeta transition-opacity hover:bg-magenta hover:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta md:grid md:opacity-0 md:group-hover:opacity-100'

// prioridad: las primeras tarjetas, que se ven sin bajar, cargan su foto enseguida.
// Con varias fotos se deslizan (celu) o se pasan con flechas (compu). Las
// flechas van fuera del enlace (un botón no puede ir dentro de un enlace).
// La foto recorta (overflow-hidden) las rayas de la pasada, que esperan
// escondidas a la izquierda hasta que se pasa el mouse.
const TarjetaProducto = ({ producto, prioridad = false }) => {
  const quieto = useReducedMotion()
  const tira = useRef(null)
  const [indice, setIndice] = useState(0)
  const fotos = producto.fotos?.length ? producto.fotos : producto.foto ? [producto.foto] : []
  const irA = (numero) => {
    const elemento = tira.current
    if (!elemento) return
    elemento.scrollTo?.({ left: numero * elemento.clientWidth, behavior: quieto ? 'auto' : 'smooth' })
    setIndice(numero)
  }
  const flecha = (texto) => textos.fotosTarjeta[texto].replace('{producto}', producto.nombre)

  return (
    <motion.article
      whileHover={quieto ? undefined : { y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="group relative bg-white rounded-marca shadow-tarjeta hover:shadow-elevada"
    >
      <Link
        to={`/producto/${producto.slug}`}
        className="block rounded-marca outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
      >
        {fotos.length > 0 ? (
          <div className="relative overflow-hidden rounded-t-marca">
            <FotosTarjeta ref={tira} fotos={fotos} indice={indice} alDeslizar={setIndice} prioridad={prioridad} quieto={quieto} descuento={tieneDescuento(producto) ? producto.descuento : 0} />
            {!quieto && <PasadaTinta />}
          </div>
        ) : (
          <div
            data-testid="sin-foto-tarjeta"
            className="aspect-square w-full rounded-t-marca bg-gris-claro flex items-center justify-center p-4"
          >
            <span className="font-titulos text-sm text-grafito text-center leading-tight">
              {producto.nombre}
            </span>
          </div>
        )}
        <div className="flex flex-col gap-2.5 p-3 md:p-4">
          {producto.personalizable && (
            <span className="bg-amarillo px-2 py-0.5 md:px-3 md:py-1 rounded-marca self-start text-violeta text-xs font-extrabold">
              {textosCompra.producto.personalizable}
            </span>
          )}
          <h3 className="truncate">{producto.nombre}</h3>
          {producto.resenas_cantidad > 0 && (
            <p className="flex items-center gap-1 text-xs text-grafito">
              <Estrellas valor={producto.resenas_promedio} tamano={14} />
              <span>({producto.resenas_cantidad})</span>
            </p>
          )}
          <PrecioProducto producto={producto} />
          {producto.stock === 0 && (
            <span className="bg-error px-3 py-1 rounded-marca self-start text-white text-xs font-extrabold">
              Sin stock
            </span>
          )}
        </div>
      </Link>
      {fotos.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-square items-center justify-between px-2">
          <button type="button" aria-label={flecha('anterior')} disabled={indice === 0} onClick={() => irA(indice - 1)} className={`${FLECHA} disabled:invisible`}>
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <button type="button" aria-label={flecha('siguiente')} disabled={indice === fotos.length - 1} onClick={() => irA(indice + 1)} className={`${FLECHA} disabled:invisible`}>
            <ChevronRight aria-hidden="true" size={20} />
          </button>
        </div>
      )}
    </motion.article>
  )
}

export default TarjetaProducto
