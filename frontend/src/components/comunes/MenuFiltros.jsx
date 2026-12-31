import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, SlidersHorizontal } from 'lucide-react'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.filtros

const claseOpcion = (elegida) =>
  `inline-flex min-h-11 items-center gap-1.5 rounded-marca px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 ${
    elegida ? 'bg-magenta text-white' : 'bg-gris-claro text-violeta hover:bg-magenta/15'
  }`

// Una opción: enlace (si cambia de página, como las categorías del catálogo)
// o botón que se marca. La elegida va en magenta con un tilde.
const Opcion = ({ opcion, elegida, alElegir }) => {
  const contenido = (
    <>
      {elegida && <Check aria-hidden="true" size={16} />}
      {opcion.texto}
    </>
  )
  if (opcion.enlace) {
    return (
      <Link to={opcion.enlace} aria-current={elegida ? 'page' : undefined} onClick={alElegir} className={claseOpcion(elegida)}>
        {contenido}
      </Link>
    )
  }
  return (
    <button type="button" aria-pressed={elegida} onClick={alElegir} className={claseOpcion(elegida)}>
      {contenido}
    </button>
  )
}

// Botón «Filtrar» que abre un desplegable con el estilo de la tienda, en vez
// de muchos botones y listas sueltas. Cada sección tiene un título y sus
// opciones; elegir una se aplica enseguida. Se cierra con «Listo», con Escape
// o tocando afuera. activos: cuántos filtros hay puestos (sale en el botón).
// secciones: [{ id, titulo, opciones: [{ valor, texto, enlace? }], valor, alCambiar, navegacion? }]
const MenuFiltros = ({ secciones, activos = 0, alinear = 'derecha', children = null }) => {
  const [abierto, setAbierto] = useState(false)
  const contenedor = useRef(null)
  const boton = useRef(null)
  const idPanel = `${useId()}-filtros`

  useEffect(() => {
    if (!abierto) return undefined
    const alTocarAfuera = (evento) => {
      if (!contenedor.current?.contains(evento.target)) setAbierto(false)
    }
    const alTeclear = (evento) => {
      if (evento.key !== 'Escape') return
      setAbierto(false)
      boton.current?.focus()
    }
    document.addEventListener('mousedown', alTocarAfuera)
    document.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('mousedown', alTocarAfuera)
      document.removeEventListener('keydown', alTeclear)
    }
  }, [abierto])

  return (
    <div ref={contenedor} className="relative">
      <button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        aria-controls={idPanel}
        onClick={() => setAbierto((antes) => !antes)}
        className={`inline-flex min-h-11 items-center gap-2 rounded-marca border-2 px-4 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 ${
          abierto ? 'border-violeta bg-violeta text-white' : 'border-violeta bg-white text-violeta hover:bg-violeta hover:text-white'
        }`}
      >
        <SlidersHorizontal aria-hidden="true" size={18} />
        {t.filtrar}
        {activos > 0 && (
          <span className="grid size-6 place-items-center rounded-etiqueta bg-magenta text-xs text-white">
            <span className="sr-only">{t.activos} </span>
            {activos}
          </span>
        )}
      </button>
      {abierto && (
        <div
          id={idPanel}
          role="group"
          aria-label={t.filtrar}
          className={`absolute top-full z-30 mt-2 grid w-[min(22rem,calc(100vw-2.5rem))] gap-4 rounded-marca border border-gris-claro bg-white p-4 shadow-elevada ${
            alinear === 'derecha' ? 'right-0' : 'left-0'
          }`}
        >
          {secciones.map((seccion) => {
            const opciones = (
              <div className="flex flex-wrap gap-2">
                {seccion.opciones.map((opcion) => (
                  <Opcion
                    key={opcion.valor}
                    opcion={opcion}
                    elegida={opcion.valor === seccion.valor}
                    alElegir={() => seccion.alCambiar(opcion.valor)}
                  />
                ))}
              </div>
            )
            return (
              <div key={seccion.id} className="grid gap-2">
                <p id={`${idPanel}-${seccion.id}`} className="text-sm font-bold text-grafito">{seccion.titulo}</p>
                {seccion.navegacion ? (
                  <nav aria-label={seccion.navegacion}>{opciones}</nav>
                ) : (
                  <div role="group" aria-labelledby={`${idPanel}-${seccion.id}`}>{opciones}</div>
                )}
              </div>
            )
          })}
          {children}
          <button
            type="button"
            onClick={() => {
              setAbierto(false)
              boton.current?.focus()
            }}
            className="min-h-11 rounded-marca bg-magenta px-4 font-bold text-white transition-colors hover:bg-violeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
          >
            {t.listo}
          </button>
        </div>
      )}
    </div>
  )
}

export default MenuFiltros
