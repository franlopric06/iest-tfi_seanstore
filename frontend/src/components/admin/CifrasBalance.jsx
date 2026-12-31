import formatearPrecio from '../../utils/formatearPrecio.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance

// Cada cifra con su color de la marca. Sobre el amarillo el texto va violeta.
const COLORES_CIFRA = {
  violeta: 'bg-violeta text-white',
  magenta: 'bg-magenta text-white',
  exito: 'bg-exito text-white',
  amarillo: 'bg-amarillo text-violeta',
}

const Cifra = ({ titulo, valor, detalle, color }) => (
  <div className={`rounded-marca p-4 ${COLORES_CIFRA[color]}`}>
    <p className="text-sm font-bold opacity-85">{titulo}</p>
    <p className="break-words font-titulos text-xl md:text-2xl">{valor}</p>
    {detalle && <p className="text-xs opacity-85">{detalle}</p>}
  </div>
)

// Las cuatro cifras de arriba del balance: ingresos, pedidos, ticket y lo que espera pago.
const CifrasBalance = ({ balance }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <Cifra
      titulo={t.ingresos}
      valor={formatearPrecio(balance.ingresos)}
      detalle={
        [balance.envios > 0 && `${t.envios}: ${formatearPrecio(balance.envios)}`, balance.descuentos > 0 && `${t.descuentos}: -${formatearPrecio(balance.descuentos)}`]
          .filter(Boolean)
          .join(' · ') || null
      }
      color="violeta"
    />
    <Cifra titulo={t.pedidos} valor={balance.pedidos} color="magenta" />
    <Cifra titulo={t.ticket} valor={formatearPrecio(balance.ticket_promedio)} color="exito" />
    <Cifra
      color="amarillo"
      titulo={t.pendientes}
      valor={formatearPrecio(balance.pendientes.importe)}
      detalle={t.pendientesDetalle.replace('{cantidad}', balance.pendientes.pedidos).replace('{importe}', formatearPrecio(balance.pendientes.importe))}
    />
  </div>
)

export default CifrasBalance
