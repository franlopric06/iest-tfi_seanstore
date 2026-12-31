import EtiquetaEstado from '../compra/EtiquetaEstado.jsx'
import EnlaceVolver from './EnlaceVolver.jsx'
import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosCompra.panel.detalle
const tp = textosPanelTienda.detalle
const fechaLarga = (valor) =>
  new Date(valor).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

// Arriba del detalle: volver, código, estado y fecha a la izquierda, y el
// total grande (a la derecha en la compu), sobre el fondo de la página y con
// una raya abajo.
const EncabezadoPedido = ({ pedido }) => (
  <header className="grid gap-2">
    <EnlaceVolver seccion="pedidos" texto={t.volver} />
    <div className="flex flex-wrap items-end justify-between gap-4 border-b-4 border-magenta pb-4">
      <div className="grid gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-titulos text-3xl text-violeta md:text-4xl">{pedido.codigo}</h1>
          <EtiquetaEstado estado={pedido.estado} metodoPago={pedido.metodo_pago} />
        </div>
        {pedido.creado_en && <p className="text-sm text-grafito">{tp.hecho.replace('{fecha}', fechaLarga(pedido.creado_en))}</p>}
      </div>
      <div className="md:text-right">
        <p className="text-sm font-bold text-grafito">{t.total}</p>
        <p className="font-titulos text-3xl text-magenta md:text-4xl">{formatearPrecio(pedido.total)}</p>
        {Number(pedido.descuento) > 0 && (
          <p className="text-sm font-bold text-exito">{tp.conDescuento.replace('{importe}', formatearPrecio(pedido.descuento))}</p>
        )}
      </div>
    </div>
  </header>
)

export default EncabezadoPedido
