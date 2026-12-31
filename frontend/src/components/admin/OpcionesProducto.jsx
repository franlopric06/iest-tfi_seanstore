import textos from '../../data/textos.js'
import textosCompra from '../../data/textosCompra.js'

const etiquetas = textos.panel.formulario
const etiquetasStock = textosCompra.panel.stock
const CASILLA = 'size-5 shrink-0 accent-magenta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta'
const FILA = 'flex min-h-11 cursor-pointer items-start gap-3 rounded-marca border border-gris-claro bg-white p-3 text-sm text-violeta transition-colors hover:border-magenta/40 has-checked:border-magenta has-checked:bg-magenta/5'

// Las dos opciones del producto como filas que se marcan enteras: destacado
// en la portada y si el cliente puede subir su propio diseño.
const OpcionesProducto = ({ destacado, personalizable, alCambiar }) => (
  <div className="grid gap-2 md:grid-cols-2">
    <label className={FILA}>
      <input type="checkbox" checked={destacado} onChange={(evento) => alCambiar('destacado', evento.target.checked)} className={CASILLA} />
      <span className="font-bold">{etiquetas.destacado}</span>
    </label>
    <label className={FILA}>
      <input
        type="checkbox"
        checked={personalizable}
        onChange={(evento) => alCambiar('personalizable', evento.target.checked)}
        aria-describedby="producto-personalizable-ayuda"
        className={CASILLA}
      />
      <span className="grid gap-0.5">
        <span className="font-bold">{etiquetasStock.personalizable}</span>
        <span id="producto-personalizable-ayuda" className="text-grafito">{etiquetasStock.personalizableAyuda}</span>
      </span>
    </label>
  </div>
)

export default OpcionesProducto
