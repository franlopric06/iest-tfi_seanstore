import { Check, Undo2, X } from 'lucide-react'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const tp = textosPanelTienda.detalle
const PASOS_RETIRO = ['pendiente_pago', 'pagado', 'en_produccion', 'listo', 'entregado']
const PASOS_ENVIO = ['pendiente_pago', 'pagado', 'en_produccion', 'listo', 'enviado', 'entregado']

// Los pasos del pedido de izquierda a derecha: los hechos en magenta con un
// tilde, el actual remarcado y los que faltan en gris. En el celu se desliza.
const PasosPedido = ({ estado, tipoEntrega, motivo }) => {
  if (estado === 'cancelado' || estado === 'devuelto') {
    return (
      <div className="grid gap-1 rounded-marca border-l-4 border-error bg-error/10 p-3 text-error">
        <p className="flex items-center gap-2 font-bold">
          {estado === 'cancelado' ? <X aria-hidden="true" size={18} /> : <Undo2 aria-hidden="true" size={18} />}
          {tp[estado]}
        </p>
        {motivo && <p className="text-sm text-violeta"><strong>{tp.motivo}:</strong> {motivo}</p>}
      </div>
    )
  }
  const pasos = tipoEntrega === 'envio' ? PASOS_ENVIO : PASOS_RETIRO
  const actual = pasos.indexOf(estado)
  return (
    <ol aria-label={tp.pasos} className="flex gap-1 overflow-x-auto pb-1">
      {pasos.map((paso, indice) => {
        const hecho = indice <= actual
        return (
          <li key={paso} aria-current={indice === actual ? 'step' : undefined} className="flex min-w-28 flex-1 flex-col gap-2">
            <span aria-hidden="true" className={`h-1.5 rounded-etiqueta ${hecho ? 'bg-magenta' : 'bg-gris-claro'}`} />
            <span className={`flex items-center gap-1.5 text-sm ${indice === actual ? 'font-extrabold text-magenta' : hecho ? 'font-bold text-violeta' : 'text-grafito'}`}>
              {hecho && <Check aria-hidden="true" size={15} strokeWidth={3} />}
              {textosCompra.estados[paso]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default PasosPedido
