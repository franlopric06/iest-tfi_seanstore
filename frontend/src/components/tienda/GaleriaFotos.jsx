import { useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import textos from '../../data/textos.js'

const t = textos.galeria
const FLECHA =
  'absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-marca bg-white/90 text-violeta shadow-tarjeta transition-colors hover:bg-magenta hover:text-white disabled:invisible focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta md:grid'

// Fotos del detalle del producto: la grande se desliza con el dedo (cada una
// frena en su lugar) y en la compu se pasa con flechas a los costados o con
// las flechas del teclado. «1/4» arriba, puntitos abajo en el celu y las
// miniaturas, que se marcan solas según la foto que se ve.
const GaleriaFotos = ({ fotos }) => {
  const quieto = useReducedMotion()
  const tira = useRef(null)
  const [indice, setIndice] = useState(0)

  if (!fotos || fotos.length === 0) return null

  const ordenadas = [...fotos].sort((a, b) => a.orden - b.orden)
  const total = ordenadas.length

  const irA = (numero) => {
    const destino = Math.max(0, Math.min(total - 1, numero))
    const elemento = tira.current
    elemento?.scrollTo?.({ left: destino * elemento.clientWidth, behavior: quieto ? 'auto' : 'smooth' })
    setIndice(destino)
  }

  const alTeclear = (evento) => {
    const paso = { ArrowLeft: -1, ArrowRight: 1 }[evento.key]
    if (!paso) return
    evento.preventDefault()
    irA(indice + paso)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-marca bg-gris-claro">
        <div
          ref={tira}
          tabIndex={total > 1 ? 0 : undefined}
          aria-label={total > 1 ? t.fotos : undefined}
          onKeyDown={alTeclear}
          onScroll={(evento) => setIndice(Math.round(evento.currentTarget.scrollLeft / evento.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-magenta [&::-webkit-scrollbar]:hidden"
        >
          {ordenadas.map((foto, numero) => (
            <div key={foto.orden ?? foto.url} className="relative w-full shrink-0 snap-center">
              <img
                src={foto.url}
                alt={foto.alt}
                width="1024"
                height="1024"
                loading={numero === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable="false"
                className="aspect-square w-full object-cover"
              />
              {foto.generada_con_ia && (
                <span className="absolute left-2 top-2 rounded-etiqueta bg-grafito/70 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {textos.generadoConIA}
                </span>
              )}
            </div>
          ))}
        </div>
        {total > 1 && (
          <>
            <span
              aria-live="polite"
              aria-label={t.contador.replace('{numero}', indice + 1).replace('{total}', total)}
              className="absolute right-2 top-2 rounded-etiqueta bg-violeta/85 px-2.5 py-0.5 text-sm font-bold text-white"
            >
              <span aria-hidden="true">{indice + 1}/{total}</span>
            </span>
            <button type="button" aria-label={t.anterior} disabled={indice === 0} onClick={() => irA(indice - 1)} className={`${FLECHA} left-3`}>
              <ChevronLeft aria-hidden="true" size={22} />
            </button>
            <button type="button" aria-label={t.siguiente} disabled={indice === total - 1} onClick={() => irA(indice + 1)} className={`${FLECHA} right-3`}>
              <ChevronRight aria-hidden="true" size={22} />
            </button>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden">
              {ordenadas.map((foto, numero) => (
                <span key={foto.orden ?? foto.url} className={`h-2 rounded-etiqueta transition-all ${numero === indice ? 'w-5 bg-white' : 'w-2 bg-white/60'}`} />
              ))}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex flex-wrap gap-2">
          {ordenadas.map((foto, numero) => (
            <button
              type="button"
              key={foto.orden ?? foto.url}
              aria-label={t.ver.replace('{numero}', numero + 1).replace('{descripcion}', foto.alt)}
              aria-pressed={numero === indice}
              onClick={() => irA(numero)}
              className={`overflow-hidden rounded-marca border-2 transition-colors ${
                numero === indice ? 'border-magenta' : 'border-transparent hover:border-gris-claro'
              } outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-1`}
            >
              <img src={foto.url} alt="" loading="lazy" decoding="async" width="1024" height="1024" className="aspect-square w-16 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default GaleriaFotos
