import { useState } from 'react'
import { CalendarDays, Percent } from 'lucide-react'
import SeccionFormulario from './SeccionFormulario.jsx'
import CampoFormulario, { CLASE_CAMPO } from './CampoFormulario.jsx'
import CalendarioMes from './CalendarioMes.jsx'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { diaArgentina } from '../../utils/balance.js'
import { diaYMes, precioConDescuento } from '../../utils/descuento.js'
import textos from '../../data/textos.js'

const etiquetas = textos.panel.formulario
const fechaLarga = (fecha) => (fecha ? fecha.split('-').reverse().join('/') : etiquetas.sinFechaFin)

// Bloque «Descuento» del producto: se activa con un tilde, se pone el
// porcentaje y, si se quiere, el día en que termina (calendario propio).
// Abajo muestra cuánto salía, cuánto sale ahora y cuánto ahorra el cliente.
const BloqueDescuento = ({ borrador, aviso, alCambiar }) => {
  const [calendario, setCalendario] = useState(false)
  const precio = Number(borrador.precio) || 0
  const porcentaje = Number(borrador.descuento) || 0
  const valido = borrador.conDescuento && Number.isInteger(porcentaje) && porcentaje >= 1 && porcentaje <= 90
  const ahora = precioConDescuento(precio, valido ? porcentaje : 0)

  return (
    <SeccionFormulario id="bloque-descuento" titulo={etiquetas.bloqueDescuento} ayuda={etiquetas.bloqueDescuentoAyuda} Icono={Percent} color="magenta" nivel={3}>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold text-violeta">
        <input type="checkbox" checked={borrador.conDescuento} onChange={(evento) => alCambiar('conDescuento', evento.target.checked)} className="size-5 accent-magenta" />
        {etiquetas.conDescuento}
      </label>
      {borrador.conDescuento && (
        <div className="grid gap-4 md:grid-cols-2">
          <CampoFormulario id="producto-descuento" etiqueta={etiquetas.porcentaje} aviso={aviso}>
            <input
              id="producto-descuento"
              type="number"
              min="1"
              max="90"
              step="1"
              inputMode="numeric"
              value={borrador.descuento}
              onChange={(evento) => alCambiar('descuento', evento.target.value)}
              aria-invalid={Boolean(aviso)}
              aria-describedby={aviso ? 'producto-descuento-aviso' : undefined}
              className={CLASE_CAMPO}
            />
          </CampoFormulario>
          <div className="grid content-start gap-1 text-sm text-grafito">
            <span aria-hidden="true" className="font-bold">{etiquetas.termina}</span>
            <button
              type="button"
              aria-expanded={calendario}
              aria-label={etiquetas.abrirFechaFin.replace('{fecha}', fechaLarga(borrador.descuento_hasta))}
              onClick={() => setCalendario((abierto) => !abierto)}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-marca border bg-white px-3 text-left font-bold text-violeta ${calendario ? 'border-magenta' : 'border-gris-claro hover:border-magenta/50'}`}
            >
              {fechaLarga(borrador.descuento_hasta)}
              <CalendarDays aria-hidden="true" size={18} className="text-magenta" />
            </button>
            {borrador.descuento_hasta && (
              <button type="button" onClick={() => alCambiar('descuento_hasta', '')} className="min-h-11 justify-self-start font-bold text-magenta hover:underline">
                {etiquetas.quitarFecha}
              </button>
            )}
          </div>
          {calendario && (
            <div className="rounded-marca border border-gris-claro p-3 md:col-span-2 md:max-w-sm md:justify-self-end">
              <CalendarioMes
                valor={borrador.descuento_hasta || diaArgentina()}
                min={diaArgentina()}
                permitirFuturo
                alElegir={(dia) => {
                  alCambiar('descuento_hasta', dia)
                  setCalendario(false)
                }}
              />
            </div>
          )}
        </div>
      )}
      <div aria-live="polite" className="flex flex-wrap items-center gap-3 rounded-marca bg-fondo p-3">
        {valido ? (
          <>
            <span className="rounded-etiqueta bg-error px-2 py-0.5 text-sm font-extrabold text-white">-{porcentaje}%</span>
            <span className="text-grafito line-through">{formatearPrecio(precio)}</span>
            <span className="font-titulos text-2xl text-magenta">{formatearPrecio(ahora)}</span>
            <span className="text-sm text-grafito">
              {etiquetas.ahorra.replace('{importe}', formatearPrecio(precio - ahora))}
              {borrador.descuento_hasta && ` · ${etiquetas.hastaEl.replace('{fecha}', diaYMes(borrador.descuento_hasta))}`}
            </span>
          </>
        ) : (
          <>
            <span className="rounded-etiqueta bg-grafito px-2 py-0.5 text-sm font-extrabold text-white">{etiquetas.sinDescuento}</span>
            <span className="font-titulos text-2xl text-violeta">{formatearPrecio(precio)}</span>
          </>
        )}
      </div>
    </SeccionFormulario>
  )
}

export default BloqueDescuento
