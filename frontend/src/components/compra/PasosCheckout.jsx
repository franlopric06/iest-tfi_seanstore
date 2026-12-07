import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.checkout

// Indicador de pasos (1 Tus datos · 2 Entrega · 3 Pago), el actual en magenta.
const PasosCheckout = ({ paso }) => (
  <ol aria-label={t.pasoActual.replace('{numero}', paso).replace('{nombre}', t.pasos[paso - 1])} className="mb-6 flex gap-2">
    {t.pasos.map((nombre, indice) => {
      const numero = indice + 1
      const actual = numero === paso
      return (
        <li
          key={nombre}
          aria-current={actual ? 'step' : undefined}
          className={`flex flex-1 items-center gap-2 rounded-marca border-b-4 px-2 pb-2 text-sm font-bold ${
            actual ? 'border-magenta text-magenta' : numero < paso ? 'border-violeta text-violeta' : 'border-gris-claro text-grafito'
          }`}
        >
          <span className="font-titulos">{numero}</span>
          <span>{nombre}</span>
        </li>
      )
    })}
  </ol>
)

export default PasosCheckout
