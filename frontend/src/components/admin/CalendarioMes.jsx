import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { celdasDelMes, primeroDelMes, sumarDias, sumarMeses } from '../../utils/calendario.js'
import { diaArgentina } from '../../utils/balance.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance.calendario
const FLECHA = 'grid size-11 place-items-center rounded-marca bg-gris-claro text-violeta transition-colors hover:bg-gris-claro/70 disabled:cursor-default disabled:opacity-35'
const MOVER = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

// Calendario propio para elegir un día, con los colores de la tienda. El día
// elegido va en magenta, los días del rango (desde-hasta) en magenta clarito,
// hoy con un punto amarillo, y los que no se pueden elegir (antes de "min",
// después de "max" o futuros) apagados. Se maneja también con las flechas.
// permitirFuturo: para fechas que vienen (como el fin de un descuento).
const CalendarioMes = ({ valor, min, max, rango, alElegir, permitirFuturo = false }) => {
  const hoy = diaArgentina()
  const tope = permitirFuturo ? max ?? '9999-12-31' : max && max < hoy ? max : hoy
  const [mes, setMes] = useState(() => primeroDelMes(valor || tope))
  const [foco, setFoco] = useState(valor || tope)
  const grilla = useRef(null)
  const moverFoco = useRef(false)
  const habilitado = (dia) => dia <= tope && (!min || dia >= min)

  useEffect(() => {
    if (!moverFoco.current) return
    moverFoco.current = false
    grilla.current?.querySelector(`[data-dia="${foco}"]`)?.focus()
  }, [foco, mes])

  const alTeclear = (evento) => {
    const paso = MOVER[evento.key]
    if (!paso) return
    evento.preventDefault()
    const nuevo = sumarDias(foco, paso)
    if (!habilitado(nuevo)) return
    moverFoco.current = true
    setFoco(nuevo)
    if (primeroDelMes(nuevo) !== mes) setMes(primeroDelMes(nuevo))
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <button type="button" aria-label={t.mesAnterior} disabled={min && mes <= primeroDelMes(min)} onClick={() => setMes(sumarMeses(mes, -1))} className={FLECHA}>
          <ChevronLeft size={20} strokeWidth={2.5} />
        </button>
        <strong aria-live="polite" className="font-titulos font-normal text-violeta">
          {t.meses[Number(mes.slice(5, 7)) - 1]} {mes.slice(0, 4)}
        </strong>
        <button type="button" aria-label={t.mesSiguiente} disabled={mes >= primeroDelMes(tope)} onClick={() => setMes(sumarMeses(mes, 1))} className={FLECHA}>
          <ChevronRight size={20} strokeWidth={2.5} />
        </button>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-xs font-bold text-grafito">
        {t.dias.map((dia) => <span key={dia} className="py-1">{dia}</span>)}
      </div>
      <div ref={grilla} onKeyDown={alTeclear} className="grid grid-cols-7 gap-y-1">
        {celdasDelMes(mes).map((dia, indice) => {
          if (!dia) return <span key={`vacio-${indice}`} />
          const elegido = dia === valor
          const enRango = rango && dia >= rango.desde && dia <= rango.hasta
          return (
            <button
              key={dia}
              type="button"
              data-dia={dia}
              disabled={!habilitado(dia)}
              tabIndex={dia === foco ? 0 : -1}
              aria-pressed={elegido}
              aria-label={`${Number(dia.slice(8, 10))} de ${t.meses[Number(dia.slice(5, 7)) - 1]}`}
              onClick={() => alElegir(dia)}
              className={`relative h-10 rounded-marca text-sm font-bold transition-colors disabled:cursor-default disabled:text-grafito/35 ${
                elegido ? 'bg-magenta text-white' : enRango ? 'bg-magenta/12 text-violeta' : 'text-violeta hover:bg-gris-claro'
              }`}
            >
              {Number(dia.slice(8, 10))}
              {dia === diaArgentina() && <span aria-hidden="true" className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-amarillo" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default CalendarioMes
