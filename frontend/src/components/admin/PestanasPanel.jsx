import { useRef } from 'react'
import { SECCIONES_PANEL } from '../../data/seccionesPanel.js'

// Menú de secciones del panel. Cada una con su ícono y su color; la elegida se
// pinta entera. En el celular va en una sola fila que se desliza con el dedo.
// Con el teclado: flechas izquierda y derecha para moverse.
const PestanasPanel = ({ pestanas, activa, etiqueta, alElegir }) => {
  const botones = useRef([])

  const mover = (evento, indice) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key]
    if (!paso) return
    evento.preventDefault()
    const siguiente = (indice + paso + pestanas.length) % pestanas.length
    alElegir(pestanas[siguiente].id)
    botones.current[siguiente]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={etiqueta}
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
    >
      {pestanas.map((pestana, indice) => {
        const seleccionada = activa === pestana.id
        const { Icono, activa: claseActiva, icono } = SECCIONES_PANEL[pestana.id]
        return (
          <button
            key={pestana.id}
            ref={(boton) => {
              botones.current[indice] = boton
            }}
            id={`tab-${pestana.id}`}
            type="button"
            role="tab"
            aria-selected={seleccionada}
            aria-controls={`panel-${pestana.id}`}
            tabIndex={seleccionada ? 0 : -1}
            onClick={() => alElegir(pestana.id)}
            onKeyDown={(evento) => mover(evento, indice)}
            className={`flex min-h-11 shrink-0 items-center gap-2 rounded-marca py-1 pl-1 pr-4 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 ${
              seleccionada ? `${claseActiva} shadow-tarjeta` : 'bg-white text-violeta hover:bg-gris-claro'
            }`}
          >
            <span
              aria-hidden="true"
              className={`grid size-9 place-items-center rounded-etiqueta ${seleccionada ? 'bg-white/20' : icono}`}
            >
              <Icono size={18} />
            </span>
            {pestana.texto}
          </button>
        )
      })}
    </div>
  )
}

export default PestanasPanel
