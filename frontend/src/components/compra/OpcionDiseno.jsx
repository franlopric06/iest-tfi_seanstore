import textosCompra from '../../data/textosCompra.js'
import { opcionGrande } from '../../utils/clasesTienda.js'

const t = textosCompra.diseno

// Las dos opciones grandes del detalle: "Tengo mi diseño" y "No tengo diseño".
const OpcionDiseno = ({ opcion, alElegir }) => (
  <fieldset>
    <legend className="font-titulos text-violeta">{t.leyenda}</legend>
    <div className="mt-2 grid grid-cols-2 gap-3">
      {[
        ['tengo', t.tengo, t.tengoAyuda],
        ['no', t.noTengo, t.noTengoAyuda],
      ].map(([valor, titulo, ayuda]) => (
        <button
          key={valor}
          type="button"
          aria-pressed={opcion === valor}
          onClick={() => alElegir(valor)}
          className={opcionGrande(opcion === valor)}
        >
          <span className="font-titulos text-sm">{titulo}</span>
          <span className="text-xs text-grafito">{ayuda}</span>
        </button>
      ))}
    </div>
  </fieldset>
)

export default OpcionDiseno
