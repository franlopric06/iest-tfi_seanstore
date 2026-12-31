import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const MEDIOS = textosPanelTienda.medios
const t = textosPanelTienda.detalle

// Cómo pagó el cliente: un campo propio que al tocarlo despliega la lista con
// círculos (en vez de la lista del navegador). Se cierra al elegir, con
// Escape o tocando afuera.
const ElegirMedio = ({ titulo, valor, alCambiar }) => {
  const id = useId()
  const [abierta, setAbierta] = useState(false)
  const caja = useRef(null)
  const boton = useRef(null)

  useEffect(() => {
    if (!abierta) return undefined
    const alTocarAfuera = (evento) => !caja.current?.contains(evento.target) && setAbierta(false)
    const alTeclear = (evento) => evento.key === 'Escape' && setAbierta(false)
    document.addEventListener('mousedown', alTocarAfuera)
    document.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('mousedown', alTocarAfuera)
      document.removeEventListener('keydown', alTeclear)
    }
  }, [abierta])

  const elegir = (clave) => {
    alCambiar(clave)
    setAbierta(false)
    boton.current?.focus()
  }

  return (
    <div ref={caja} className="relative grid max-w-md gap-1.5">
      <span id={`${id}-titulo`} className="text-sm font-bold">{titulo}</span>
      <button
        ref={boton}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={abierta}
        aria-labelledby={`${id}-titulo ${id}-valor`}
        onClick={() => setAbierta(!abierta)}
        className={`flex min-h-12 items-center justify-between gap-3 rounded-marca border-2 bg-white px-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-magenta ${abierta ? 'border-magenta' : 'border-gris-claro'}`}
      >
        <span id={`${id}-valor`} className={valor ? 'font-bold text-violeta' : 'text-grafito'}>{valor ? MEDIOS[valor] : t.elegirMedio}</span>
        <ChevronDown aria-hidden="true" size={20} className={`flex-none transition-transform ${abierta ? 'rotate-180' : ''}`} />
      </button>
      {abierta && (
        <ul role="listbox" aria-labelledby={`${id}-titulo`} className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-marca border-2 border-gris-claro bg-white shadow-elevada">
          {Object.entries(MEDIOS).map(([clave, texto]) => {
            const elegido = valor === clave
            return (
              <li key={clave} className="border-t border-gris-claro first:border-t-0">
                <button
                  type="button"
                  role="option"
                  aria-selected={elegido}
                  onClick={() => elegir(clave)}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left outline-none focus-visible:bg-fondo ${elegido ? 'bg-magenta/10 font-extrabold text-magenta' : 'font-bold text-violeta hover:bg-fondo'}`}
                >
                  {texto}
                  <span aria-hidden="true" className={`size-5.5 flex-none rounded-full ${elegido ? 'border-[7px] border-magenta' : 'border-2 border-gris-claro'}`} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default ElegirMedio
