import { CreditCard, Wallet } from 'lucide-react'
import textosCompra from '../../data/textosCompra.js'
import { opcionGrande } from '../../utils/clasesTienda.js'
import CajaConfianza from '../confianza/CajaConfianza.jsx'

const t = textosCompra.checkout

// Elegir cómo pagar. "Pagar al retirar" solo si el pedido se retira en el local.
const PasoPago = ({ metodo, tipoEntrega, alCambiar }) => {
  const opciones = [
    { valor: 'mercadopago', titulo: t.pagarMP, ayuda: t.pagarMPAyuda, Icono: CreditCard, habilitada: true },
    {
      valor: 'en_local',
      titulo: t.pagarLocal,
      ayuda: tipoEntrega === 'retiro' ? t.pagarLocalAyuda : t.soloRetiro,
      Icono: Wallet,
      habilitada: tipoEntrega === 'retiro',
    },
  ]
  return (
    <div className="grid gap-4">
    <fieldset>
      <legend className="sr-only">{t.pasos[2]}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {opciones.map(({ valor, titulo, ayuda, Icono, habilitada }) => (
          <button
            key={valor}
            type="button"
            aria-pressed={metodo === valor}
            disabled={!habilitada}
            onClick={() => alCambiar(valor)}
            className={opcionGrande(metodo === valor)}
          >
            <Icono aria-hidden="true" className="h-6 w-6 text-magenta" />
            <span className="font-titulos">{titulo}</span>
            <span className="text-sm text-grafito">{ayuda}</span>
          </button>
        ))}
      </div>
    </fieldset>
    <CajaConfianza />
    </div>
  )
}

export default PasoPago
