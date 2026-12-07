import { useEffect, useRef, useState } from 'react'
import { Ruler, X } from 'lucide-react'
import guiasTalles from '../../data/guiasTalles.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.guiaTalles

// "Ver guía de talles" (RF05): solo aparece si el producto tiene guía y el
// negocio cargó sus medidas en data/guiasTalles.js.
const GuiaTalles = ({ tipo }) => {
  const [abierta, setAbierta] = useState(false)
  const cerrar = useRef(null)
  const guia = tipo ? guiasTalles[tipo] : null

  useEffect(() => {
    if (!abierta) return undefined
    cerrar.current?.focus()
    const alTeclear = (evento) => evento.key === 'Escape' && setAbierta(false)
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [abierta])

  if (!guia) return null
  const titulo = t.titulo.replace('{tipo}', guia.nombre)

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierta(true)}
        className="inline-flex min-h-11 items-center gap-2 self-start rounded-marca text-sm font-bold text-magenta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
      >
        <Ruler aria-hidden="true" className="h-4 w-4" />
        {t.boton}
      </button>
      {abierta && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-grafito/50 p-4" onClick={() => setAbierta(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-guia"
            onClick={(evento) => evento.stopPropagation()}
            className="w-full max-w-md rounded-marca bg-white p-5 shadow-elevada"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <h2 id="titulo-guia" className="text-lg">{titulo}</h2>
              <button
                ref={cerrar}
                type="button"
                aria-label={t.cerrar}
                onClick={() => setAbierta(false)}
                className="grid size-11 place-items-center rounded-marca focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr>{guia.columnas.map((columna) => <th key={columna} className="border-b border-gris-claro py-2">{columna}</th>)}</tr>
              </thead>
              <tbody>
                {guia.filas.map((fila) => (
                  <tr key={fila[0]}>
                    {fila.map((valor, indice) => <td key={indice} className="border-b border-gris-claro py-2">{valor}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-grafito">{t.nota}</p>
          </div>
        </div>
      )}
    </>
  )
}

export default GuiaTalles
