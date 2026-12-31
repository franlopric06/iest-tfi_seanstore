import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { celdasDelMes, ordenarRango, primeroDelMes, sumarDias, sumarMeses } from '../../utils/calendario.js'
import { diaArgentina } from '../../utils/balance.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance.calendario
const FLECHA = 'grid size-11 place-items-center rounded-marca bg-gris-claro text-violeta transition-colors hover:bg-gris-claro/70 disabled:cursor-default disabled:opacity-35'
const MOVER = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

// Calendario propio para elegir un rango: se toca el primer día y después el
// último. Los extremos van en magenta, los días del medio en magenta clarito,
// hoy con un punto amarillo y los días futuros apagados. Se maneja también
// con las flechas del teclado. Avisa con alCambiar recién cuando están los dos días.
const CalendarioRango = ({ desde, hasta, alCambiar }) => {
  const hoy = diaArgentina()
  const [mes, setMes] = useState(() => primeroDelMes(hasta))
  const [primerDia, setPrimerDia] = useState(null)
  const [foco, setFoco] = useState(hasta)
  const grilla = useRef(null)
  const moverFoco = useRef(false)
  const inicio = primerDia ?? desde
  const fin = primerDia ? null : hasta

  useEffect(() => {
    if (!moverFoco.current) return
    moverFoco.current = false
    grilla.current?.querySelector(`[data-dia="${foco}"]`)?.focus()
  }, [foco, mes])

  const tocar = (dia) => {
    setFoco(dia)
    if (!primerDia) {
      setPrimerDia(dia)
      return
    }
    setPrimerDia(null)
    alCambiar(ordenarRango(primerDia, dia))
  }

  const alTeclear = (evento) => {
    const paso = MOVER[evento.key]
    if (!paso) return
    evento.preventDefault()
    const nuevo = sumarDias(foco, paso)
    if (nuevo > hoy) return
    moverFoco.current = true
    setFoco(nuevo)
    if (primeroDelMes(nuevo) !== mes) setMes(primeroDelMes(nuevo))
  }

  const esteMes = mes === primeroDelMes(hoy)

  return (
    <div role="group" aria-label={t.nombre} className="grid gap-2">
      <div className="flex items-center justify-between">
        <button type="button" aria-label={t.mesAnterior} onClick={() => setMes(sumarMeses(mes, -1))} className={FLECHA}>
          <ChevronLeft size={20} strokeWidth={2.5} />
        </button>
        <strong aria-live="polite" className="font-titulos font-normal text-violeta">
          {t.meses[Number(mes.slice(5, 7)) - 1]} {mes.slice(0, 4)}
        </strong>
        <button type="button" aria-label={t.mesSiguiente} disabled={esteMes} onClick={() => setMes(sumarMeses(mes, 1))} className={FLECHA}>
          <ChevronRight size={20} strokeWidth={2.5} />
        </button>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-xs font-bold text-grafito">
        {t.dias.map((dia) => <span key={dia} className="py-1">{dia}</span>)}
      </div>
      <div ref={grilla} onKeyDown={alTeclear} className="grid grid-cols-7">
        {celdasDelMes(mes).map((dia, indice) => {
          if (!dia) return <span key={`vacio-${indice}`} />
          const esInicio = dia === inicio
          const esFin = dia === fin
          const extremo = esInicio || esFin
          const enMedio = fin && dia > inicio && dia < fin
          const forma = esInicio && esFin ? 'rounded-marca' : esInicio ? 'rounded-l-marca' : esFin ? 'rounded-r-marca' : ''
          return (
            <button
              key={dia}
              type="button"
              data-dia={dia}
              disabled={dia > hoy}
              tabIndex={dia === foco ? 0 : -1}
              aria-pressed={extremo}
              aria-label={`${Number(dia.slice(8, 10))} de ${t.meses[Number(dia.slice(5, 7)) - 1]}`}
              onClick={() => tocar(dia)}
              className={`relative h-10 text-sm font-bold transition-colors disabled:cursor-default disabled:text-grafito/35 ${forma} ${
                extremo ? 'bg-magenta text-white' : enMedio ? 'bg-magenta/12 text-violeta' : 'text-violeta hover:bg-gris-claro'
              }`}
            >
              {Number(dia.slice(8, 10))}
              {dia === hoy && <span aria-hidden="true" className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-amarillo" />}
            </button>
          )
        })}
      </div>
      <p className="text-sm text-grafito">{primerDia ? t.elegiUltimo : t.elegiPrimero}</p>
    </div>
  )
}

export default CalendarioRango
