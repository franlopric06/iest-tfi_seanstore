import { Images } from 'lucide-react'
import { fuentesTarjeta } from '../../utils/miniatura.js'
import textos from '../../data/textos.js'

const t = textos.fotosTarjeta

// Las fotos de la tarjeta del catálogo, una al lado de la otra: en el celu se
// deslizan con el dedo (cada una frena en su lugar) y en la compu se pasan con
// las flechas de TarjetaProducto. Con más de una foto muestra «1/4» arriba y
// puntitos abajo. ref: la tira que se desliza; indice: la foto que se ve.
// descuento: el porcentaje, que va arriba a la izquierda en rojo (0 = sin descuento).
const FotosTarjeta = ({ fotos, indice, alDeslizar, prioridad, quieto, descuento = 0, ref }) => {
  const varias = fotos.length > 1
  return (
    <div className="relative overflow-hidden rounded-t-marca">
      <div
        ref={ref}
        onScroll={(evento) => alDeslizar(Math.round(evento.currentTarget.scrollLeft / evento.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {fotos.map((foto, numero) => (
          <div key={foto.url} className="relative w-full shrink-0 snap-center">
            <img
              src={foto.url}
              {...fuentesTarjeta(foto.url)}
              alt={foto.alt}
              loading={prioridad && numero === 0 ? 'eager' : 'lazy'}
              fetchPriority={prioridad && numero === 0 ? 'high' : undefined}
              decoding="async"
              width="1024"
              height="1024"
              draggable="false"
              className={`aspect-square w-full object-cover ${quieto ? '' : 'transition-transform duration-500 group-hover:scale-[1.04]'}`}
            />
            {foto.generada_con_ia && (
              <span className={`absolute left-1.5 z-10 rounded-etiqueta bg-grafito/70 px-2 py-0.5 text-[10px] font-semibold text-white ${descuento ? 'top-9' : 'top-1.5'}`}>
                {textos.generadoConIA}
              </span>
            )}
          </div>
        ))}
      </div>
      {descuento > 0 && (
        <span aria-hidden="true" className="absolute left-1.5 top-1.5 z-10 rounded-etiqueta bg-error px-2 py-0.5 text-sm font-extrabold text-white">
          -{descuento}%
        </span>
      )}
      {varias && (
        <>
          <span
            aria-label={t.contador.replace('{numero}', indice + 1).replace('{total}', fotos.length)}
            className="absolute right-1.5 top-1.5 z-10 inline-flex items-center gap-1 rounded-etiqueta bg-violeta/80 px-2 py-0.5 text-xs font-bold text-white"
          >
            <Images aria-hidden="true" size={13} />
            <span aria-hidden="true">{indice + 1}/{fotos.length}</span>
          </span>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-1">
            {fotos.map((foto, numero) => (
              <span key={foto.url} className={`h-1.5 rounded-etiqueta transition-all ${numero === indice ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`} />
            ))}
          </span>
        </>
      )}
    </div>
  )
}

export default FotosTarjeta
