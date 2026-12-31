import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import formatearPrecio from '../../utils/formatearPrecio.js'
import curvaSuave from '../../utils/curvaSuave.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance
const ALTO = 240
const MARGEN = { izquierda: 6, derecha: 6, arriba: 14, abajo: 28 }

// "$ 23 mil" para las marcas del eje, que tienen poco lugar.
const plataCorta = (valor) =>
  valor >= 1e6 ? `$ ${(valor / 1e6).toFixed(1).replace('.', ',')} M` : valor >= 1e3 ? `$ ${Math.round(valor / 1e3)} mil` : `$ ${valor}`

// Curva suave en magenta con relleno degradado (lo vendido en las fechas
// elegidas) y línea gris punteada (el período anterior). Al pasar el mouse o
// el dedo muestra el valor de ese punto. Debajo, la tabla para quien la prefiera.
const GraficoIngresos = ({ serie }) => {
  const quieto = useReducedMotion()
  const caja = useRef(null)
  const [ancho, setAncho] = useState(600)
  const [activo, setActivo] = useState(null)

  useEffect(() => {
    if (!caja.current || typeof ResizeObserver === 'undefined') return undefined
    const vigia = new ResizeObserver(([entrada]) => setAncho(Math.max(240, entrada.contentRect.width)))
    vigia.observe(caja.current)
    return () => vigia.disconnect()
  }, [])

  const { puntos } = serie
  const cantidad = puntos.length
  const tope = Math.max(...puntos.map((punto) => Math.max(punto.a, punto.b)), 1) * 1.12
  const x = (indice) => (cantidad === 1 ? ancho / 2 : MARGEN.izquierda + (indice * (ancho - MARGEN.izquierda - MARGEN.derecha)) / (cantidad - 1))
  const y = (valor) => MARGEN.arriba + (1 - valor / tope) * (ALTO - MARGEN.arriba - MARGEN.abajo)
  const xs = puntos.map((_, indice) => x(indice))
  const linea = curvaSuave(xs, puntos.map((punto) => y(punto.a)))
  const lineaAntes = curvaSuave(xs, puntos.map((punto) => y(punto.b)))
  const cadaCuanto = Math.ceil(cantidad / (ancho < 500 ? 5 : 9))
  const elegido = activo === null ? null : puntos[activo]

  const alMover = (evento) => {
    const borde = evento.currentTarget.getBoundingClientRect()
    const paso = (ancho - MARGEN.izquierda - MARGEN.derecha) / Math.max(1, cantidad - 1)
    setActivo(Math.max(0, Math.min(cantidad - 1, Math.round((evento.clientX - borde.left - MARGEN.izquierda) / paso))))
  }

  return (
    <figure className="grid min-w-0 grid-cols-1 gap-2">
      <figcaption className="font-bold text-violeta">{t.grafico.titulo}</figcaption>
      <div aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-grafito">
        <span className="inline-flex items-center gap-2"><span className="h-[3px] w-5 rounded-sm bg-magenta" />{t.grafico.actual}</span>
        <span className="inline-flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-grafito/60" />{t.grafico.anterior}</span>
      </div>
      <div ref={caja} className="relative min-w-0">
        <svg aria-hidden="true" width={ancho} height={ALTO} className="block max-w-full touch-pan-y" onPointerMove={alMover} onPointerDown={alMover} onPointerLeave={() => setActivo(null)}>
          <defs>
            <linearGradient id="relleno-ventas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--color-magenta)', stopOpacity: 0.28 }} />
              <stop offset="1" style={{ stopColor: 'var(--color-magenta)', stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {[0.5, 1].map((nivel) => {
            const valor = (tope / 1.12) * nivel
            return (
              <g key={nivel}>
                <line x1={MARGEN.izquierda} x2={ancho - MARGEN.derecha} y1={y(valor)} y2={y(valor)} className="stroke-gris-claro" />
                <text x={MARGEN.izquierda} y={y(valor) - 5} fontSize="11" className="fill-grafito">{plataCorta(Math.round(valor / 1000) * 1000)}</text>
              </g>
            )
          })}
          <line x1={MARGEN.izquierda} x2={ancho - MARGEN.derecha} y1={y(0)} y2={y(0)} className="stroke-gris-claro" />
          <path d={`${linea}L${xs[cantidad - 1]} ${y(0)}L${xs[0]} ${y(0)}Z`} fill="url(#relleno-ventas)" />
          <path d={lineaAntes} fill="none" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" className="stroke-grafito/50" />
          <motion.path
            key={linea}
            d={linea}
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            className="stroke-magenta"
            initial={quieto ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
          {puntos.map((punto, indice) =>
            indice % cadaCuanto === 0 || indice === cantidad - 1 ? (
              <text key={punto.primero} x={x(indice)} y={ALTO - 8} fontSize="11" textAnchor={indice === 0 ? 'start' : indice === cantidad - 1 ? 'end' : 'middle'} className="fill-grafito">
                {punto.etiqueta}
              </text>
            ) : null
          )}
          {elegido && (
            <>
              <line x1={x(activo)} x2={x(activo)} y1={MARGEN.arriba} y2={ALTO - MARGEN.abajo} className="stroke-violeta/25" />
              <circle cx={x(activo)} cy={y(elegido.a)} r="6" strokeWidth="3" className="fill-magenta stroke-white" />
            </>
          )}
        </svg>
        {elegido && (
          <p
            className="pointer-events-none absolute min-w-40 -translate-x-1/2 -translate-y-[115%] rounded-marca bg-violeta px-3 py-2 text-sm leading-snug text-white shadow-elevada"
            style={{ left: Math.max(90, Math.min(ancho - 90, x(activo))), top: y(elegido.a) }}
          >
            <span className="block text-xs font-bold text-white/80">{elegido.largo}</span>
            <strong>{formatearPrecio(elegido.a)}</strong> <span className="text-white/75">· {t.grafico.antes} {formatearPrecio(elegido.b)}</span>
          </p>
        )}
      </div>
      <p className="text-xs text-grafito">{t.grafico.agrupa[serie.por]}</p>
      <details className="text-sm">
        <summary className="cursor-pointer font-bold text-magenta">{t.tabla}</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-gris-claro">
              <th scope="col" className="py-1">{t.grafico.cuando}</th>
              <th scope="col" className="py-1 text-right">{t.grafico.actual}</th>
              <th scope="col" className="py-1 text-right">{t.grafico.anterior}</th>
            </tr>
          </thead>
          <tbody>
            {puntos.map((punto) => (
              <tr key={punto.primero} className="border-b border-gris-claro">
                <td className="py-1">{punto.largo}</td>
                <td className="py-1 text-right">{formatearPrecio(punto.a)}</td>
                <td className="py-1 text-right">{formatearPrecio(punto.b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

export default GraficoIngresos
