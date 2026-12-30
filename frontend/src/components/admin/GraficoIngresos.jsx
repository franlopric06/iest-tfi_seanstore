import { useState } from 'react'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { etiquetaPunto } from '../../utils/balance.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance
const ALTO = 180

// Barras de ingresos por día (o por mes). Una sola serie en magenta, grilla
// suave, valor al pasar el mouse o tocar, y la tabla para quien la prefiera.
const GraficoIngresos = ({ serie }) => {
  const [activo, setActivo] = useState(null)
  const maximo = Math.max(...serie.puntos.map((punto) => punto.ingresos), 1)
  const cantidad = serie.puntos.length
  const cadaCuanto = Math.max(1, Math.ceil(cantidad / 10))
  const elegido = activo === null ? null : serie.puntos[activo]

  return (
    <figure className="grid min-w-0 grid-cols-1 gap-2">
      <div className="flex min-h-6 items-baseline justify-between gap-3 text-sm">
        <figcaption className="font-bold text-violeta">{t.porDia}</figcaption>
        {elegido && (
          <p aria-live="polite" className="text-grafito">
            {etiquetaPunto(elegido.clave, serie.porMes)}: <strong className="text-violeta">{formatearPrecio(elegido.ingresos)}</strong>
          </p>
        )}
      </div>
      <div className="relative" style={{ height: ALTO }} onMouseLeave={() => setActivo(null)}>
        {[0.25, 0.5, 0.75, 1].map((nivel) => (
          <div key={nivel} aria-hidden="true" className="absolute inset-x-0 border-t border-gris-claro" style={{ bottom: `${nivel * 100}%` }}>
            <span className="absolute -top-2 right-0 bg-white pl-1 text-[10px] text-grafito">{formatearPrecio(Math.round(maximo * nivel))}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-[2px] pr-16">
          {serie.puntos.map((punto, indice) => (
            <button
              key={punto.clave}
              type="button"
              onMouseEnter={() => setActivo(indice)}
              onFocus={() => setActivo(indice)}
              onClick={() => setActivo(indice)}
              aria-label={`${etiquetaPunto(punto.clave, serie.porMes)}: ${formatearPrecio(punto.ingresos)}`}
              className="group flex h-full flex-1 items-end focus-visible:outline-none"
            >
              <span
                className={`block w-full rounded-t-[4px] transition-colors ${activo === indice ? 'bg-violeta' : 'bg-magenta'} group-focus-visible:ring-2 group-focus-visible:ring-violeta`}
                style={{ height: `${(punto.ingresos / maximo) * 100}%`, minHeight: punto.ingresos > 0 ? 2 : 0 }}
              />
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="flex gap-[2px] overflow-hidden pr-16 text-[10px] text-grafito">
        {serie.puntos.map((punto, indice) => (
          <span key={punto.clave} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
            {indice % cadaCuanto === 0 ? etiquetaPunto(punto.clave, serie.porMes) : ''}
          </span>
        ))}
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer font-bold text-magenta">{t.tabla}</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-gris-claro"><th scope="col" className="py-1">{t.dia}</th><th scope="col" className="py-1 text-right">{t.ingresos}</th></tr>
          </thead>
          <tbody>
            {serie.puntos.filter((punto) => punto.ingresos > 0).map((punto) => (
              <tr key={punto.clave} className="border-b border-gris-claro">
                <td className="py-1">{etiquetaPunto(punto.clave, serie.porMes)}</td>
                <td className="py-1 text-right">{formatearPrecio(punto.ingresos)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

export default GraficoIngresos
