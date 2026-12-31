import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import CalendarioMes from './CalendarioMes.jsx'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance.calendario

// "2026-12-07" → "07/12/2026" (sin pasar por Date, así no cambia de día).
const fechaCorta = (dia) => (dia ? dia.split('-').reverse().join('/') : t.sinFecha)

// Dos campos, «Desde» y «Hasta». Al tocar uno se abre su calendario debajo;
// al elegir el día se cierra. «Desde» no puede pasar a «Hasta» ni al revés.
// Pueden quedar vacíos (cualquier día); con alQuitar aparece «Quitar fechas».
const CamposFecha = ({ desde, hasta, alCambiar, alQuitar }) => {
  const [abierto, setAbierto] = useState(null)
  const campos = [
    { id: 'desde', titulo: t.desde, valor: desde },
    { id: 'hasta', titulo: t.hasta, valor: hasta },
  ]

  const elegir = (dia) => {
    alCambiar(abierto === 'desde' ? { desde: dia, hasta } : { desde, hasta: dia })
    setAbierto(null)
  }

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3">
        {campos.map((campo) => (
          <div key={campo.id} className="grid gap-1">
            <span aria-hidden="true" className="text-sm font-bold text-grafito">{campo.titulo}</span>
            <button
              type="button"
              aria-expanded={abierto === campo.id}
              aria-label={t.abrir.replace('{campo}', campo.titulo).replace('{fecha}', fechaCorta(campo.valor))}
              onClick={() => setAbierto((actual) => (actual === campo.id ? null : campo.id))}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-marca border bg-white px-3 text-left text-sm font-bold text-violeta transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
                abierto === campo.id ? 'border-magenta' : 'border-gris-claro hover:border-magenta/50'
              }`}
            >
              {fechaCorta(campo.valor)}
              <CalendarDays aria-hidden="true" size={18} className="shrink-0 text-magenta" />
            </button>
          </div>
        ))}
      </div>
      {abierto && (
        <div className="rounded-marca border border-gris-claro p-3">
          <CalendarioMes
            key={abierto}
            valor={abierto === 'desde' ? desde : hasta}
            min={abierto === 'hasta' && desde ? desde : undefined}
            max={abierto === 'desde' && hasta ? hasta : undefined}
            rango={desde && hasta ? { desde, hasta } : null}
            alElegir={elegir}
          />
        </div>
      )}
      {alQuitar && (desde || hasta) && (
        <button
          type="button"
          onClick={() => {
            setAbierto(null)
            alQuitar()
          }}
          className="justify-self-start text-sm font-bold text-magenta underline-offset-2 hover:underline"
        >
          {t.quitar}
        </button>
      )}
    </div>
  )
}

export default CamposFecha
