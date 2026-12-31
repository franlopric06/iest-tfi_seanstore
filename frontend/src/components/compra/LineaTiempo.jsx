import { Check } from 'lucide-react'
import nombreEstado from '../../utils/nombreEstado.js'

// Línea de tiempo del seguimiento (RF18). El envío solo aparece si el pedido
// va a domicilio. Los pasos ya cumplidos se marcan con un tilde.
const PASOS_RETIRO = ['pendiente_pago', 'pagado', 'en_produccion', 'listo', 'entregado']
const PASOS_ENVIO = ['pendiente_pago', 'pagado', 'en_produccion', 'listo', 'enviado', 'entregado']

const LineaTiempo = ({ estado, tipoEntrega, metodoPago }) => {
  const pasos = tipoEntrega === 'envio' ? PASOS_ENVIO : PASOS_RETIRO
  const actual = pasos.indexOf(estado)

  return (
    <ol className="grid gap-3">
      {pasos.map((paso, indice) => {
        const hecho = indice <= actual
        return (
          <li key={paso} aria-current={indice === actual ? 'step' : undefined} className="flex items-center gap-3">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${
                hecho ? 'border-magenta bg-magenta text-white' : 'border-gris-claro bg-white text-grafito'
              }`}
            >
              {hecho ? <Check aria-hidden="true" className="h-4 w-4" /> : <span aria-hidden="true">{indice + 1}</span>}
            </span>
            <span className={indice === actual ? 'font-titulos text-violeta' : hecho ? 'font-bold' : 'text-grafito'}>
              {nombreEstado(paso, metodoPago)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default LineaTiempo
