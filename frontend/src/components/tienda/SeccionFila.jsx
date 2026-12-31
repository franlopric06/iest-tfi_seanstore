import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import TarjetaProducto from './TarjetaProducto.jsx'
import textos from '../../data/textos.js'

const RAYA = { magenta: 'bg-magenta', amarillo: 'bg-amarillo' }
const FLECHA =
  'hidden size-11 place-items-center rounded-marca bg-white text-violeta shadow-tarjeta transition-colors hover:bg-gris-claro disabled:cursor-default disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta md:grid'

// Sección de la portada con una sola fila de tarjetas que se desliza de
// costado (Ofertas y Los más pedidos): en el celu se ven dos y la puntita de
// la tercera; en la compu cuatro, con flechas al lado del enlace. Abajo,
// puntitos que marcan por dónde se va.
const SeccionFila = ({ id, titulo, bajada, raya = 'magenta', enlace, productos }) => {
  const quieto = useReducedMotion()
  const [vista, api] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps', duration: quieto ? 0 : 25 })
  const [estado, setEstado] = useState({ actual: 0, total: 0, antes: false, despues: false })

  const actualizar = useCallback((carrusel) => {
    setEstado({
      actual: carrusel.selectedScrollSnap(),
      total: carrusel.scrollSnapList().length,
      antes: carrusel.canScrollPrev(),
      despues: carrusel.canScrollNext(),
    })
  }, [])

  useEffect(() => {
    if (!api) return undefined
    // El primer dibujo se lee en el cuadro siguiente, cuando el carrusel ya midió.
    const primero = requestAnimationFrame(() => actualizar(api))
    api.on('select', actualizar).on('reInit', actualizar)
    return () => {
      cancelAnimationFrame(primero)
      api.off('select', actualizar).off('reInit', actualizar)
    }
  }, [api, actualizar])

  const nombre = (texto) => textos.fila[texto].replace('{seccion}', titulo)

  return (
    <motion.section
      aria-labelledby={id}
      initial={quieto ? false : { y: 16, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="mx-auto max-w-6xl px-5 py-8 md:py-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 pb-6">
        <div className="grid gap-1">
          <div className="relative self-start pb-2.5">
            <motion.span
              aria-hidden="true"
              initial={quieto ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease: 'easeOut', delay: 0.2 }}
              style={{ originX: 0 }}
              className={`absolute bottom-0 left-0 h-1.5 w-22 md:h-2 md:w-30 ${RAYA[raya]}`}
            />
            <h2 id={id} className="font-titulos text-3xl md:text-4xl">{titulo}</h2>
          </div>
          {bajada && <p className="text-grafito md:text-lg">{bajada}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label={nombre('anteriores')} disabled={!estado.antes} onClick={() => api?.scrollPrev()} className={FLECHA}>
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <button type="button" aria-label={nombre('siguientes')} disabled={!estado.despues} onClick={() => api?.scrollNext()} className={FLECHA}>
            <ChevronRight aria-hidden="true" size={20} />
          </button>
          <Link
            to={enlace.to}
            className="flex min-h-11 items-center rounded-marca bg-white px-4 font-titulos text-sm text-violeta shadow-tarjeta transition-colors hover:bg-gris-claro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
          >
            {enlace.texto}
            <span aria-hidden="true" className="text-magenta">&nbsp;›</span>
          </Link>
        </div>
      </div>

      <div ref={vista} className="-my-2 overflow-hidden py-2">
        <ul className="flex gap-4">
          {productos.map((producto) => (
            <li
              key={producto.slug}
              className="min-w-0 flex-[0_0_calc((100%-1rem)/2.15)] md:flex-[0_0_calc((100%-2rem)/3)] lg:flex-[0_0_calc((100%-3rem)/4)]"
            >
              <TarjetaProducto producto={producto} />
            </li>
          ))}
        </ul>
      </div>
      {estado.total > 1 && (
        <div aria-hidden="true" className="flex justify-center gap-1.5 pt-4">
          {Array.from({ length: estado.total }, (_, numero) => (
            <span key={numero} className={`h-1.5 rounded-etiqueta transition-all ${numero === estado.actual ? 'w-5 bg-magenta' : 'w-1.5 bg-violeta/25'}`} />
          ))}
        </div>
      )}
    </motion.section>
  )
}

export default SeccionFila
