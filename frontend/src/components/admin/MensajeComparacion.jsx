import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { comparacion } from '../../utils/balance.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance.comparacion

// Verde si se vendió más que en el período anterior, rojo si se vendió menos.
const ESTILOS = {
  mas: { fondo: 'bg-exito/10', icono: 'bg-exito', Icono: ArrowUp },
  menos: { fondo: 'bg-error/10', icono: 'bg-error', Icono: ArrowDown },
  igual: { fondo: 'bg-gris-claro/60', icono: 'bg-grafito', Icono: Minus },
}

// El balance en una frase: cuánto más o menos que antes y cuál fue el mejor momento.
const MensajeComparacion = ({ ingresos, anterior, serie }) => {
  const antes = serie.dias === 1 ? t.diaAnterior : t.diasAnteriores.replace('{dias}', serie.dias)
  const porcentaje = comparacion(ingresos, anterior)
  const tipo = porcentaje === null || porcentaje === 0 ? 'igual' : porcentaje > 0 ? 'mas' : 'menos'
  const frase =
    porcentaje === null
      ? t.sinAntes.replace('{antes}', antes)
      : t[tipo].replace('{porcentaje}', Math.abs(porcentaje)).replace('{antes}', antes).replace('{importe}', formatearPrecio(anterior))
  const mejor = serie.puntos.reduce((elegido, punto) => (punto.a > elegido.a ? punto : elegido), serie.puntos[0])
  const { fondo, icono, Icono } = ESTILOS[tipo]

  return (
    <p aria-live="polite" className={`flex items-start gap-3 rounded-marca p-3 text-violeta ${fondo}`}>
      <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-marca text-white ${icono}`}>
        <Icono size={18} strokeWidth={2.5} />
      </span>
      <span>
        <strong>{frase}</strong>
        {mejor?.a > 0 && ` ${t.mejor[serie.por].replace('{cuando}', mejor.largo).replace('{importe}', formatearPrecio(mejor.a))}`}
      </span>
    </p>
  )
}

export default MensajeComparacion
