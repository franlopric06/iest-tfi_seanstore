import { Store, Truck } from 'lucide-react'
import DireccionEnvio from './DireccionEnvio.jsx'
import textosCompra from '../../data/textosCompra.js'
import { opcionGrande } from '../../utils/clasesTienda.js'

const t = textosCompra.checkout

const OPCIONES = [
  { valor: 'retiro', titulo: t.retiro, ayuda: t.retiroAyuda, Icono: Store },
  { valor: 'envio', titulo: t.envio, ayuda: t.envioAyuda, Icono: Truck },
]

const PasoEntrega = ({ entrega, errores, zonas, alCambiar }) => (
  <div className="grid gap-4">
    <fieldset>
      <legend className="sr-only">{t.pasos[1]}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {OPCIONES.map(({ valor, titulo, ayuda, Icono }) => (
          <button
            key={valor}
            type="button"
            aria-pressed={entrega.tipo === valor}
            onClick={() => alCambiar({ ...entrega, tipo: valor })}
            className={opcionGrande(entrega.tipo === valor)}
          >
            <Icono aria-hidden="true" className="h-6 w-6 text-magenta" />
            <span className="font-titulos">{titulo}</span>
            <span className="text-sm text-grafito">{ayuda}</span>
          </button>
        ))}
      </div>
    </fieldset>
    {entrega.tipo === 'envio' && (
      <DireccionEnvio entrega={entrega} errores={errores} zonas={zonas} alCambiar={alCambiar} />
    )}
  </div>
)

export default PasoEntrega
