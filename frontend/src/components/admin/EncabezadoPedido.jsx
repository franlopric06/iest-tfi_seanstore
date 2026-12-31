import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import EtiquetaEstado from '../compra/EtiquetaEstado.jsx'
import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosCompra.panel.detalle
const tp = textosPanelTienda.detalle
const fechaLarga = (valor) =>
  new Date(valor).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

// Franja violeta de arriba del detalle, como la del panel: volver, código,
// estado y fecha a la izquierda, y el total grande a la derecha.
const EncabezadoPedido = ({ pedido }) => (
  <header className="bg-violeta text-white">
    <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-5 pb-6 pt-5">
      <div className="grid gap-2">
        <Link to="/admin" className="inline-flex min-h-11 items-center gap-2 justify-self-start text-sm font-bold text-white/85 underline-offset-4 hover:text-white hover:underline">
          <ArrowLeft aria-hidden="true" size={16} />
          {t.volver}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-titulos text-3xl md:text-4xl">{pedido.codigo}</h1>
          <EtiquetaEstado estado={pedido.estado} />
        </div>
        {pedido.creado_en && <p className="text-sm text-white/80">{tp.hecho.replace('{fecha}', fechaLarga(pedido.creado_en))}</p>}
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-white/80">{t.total}</p>
        <p className="font-titulos text-3xl text-amarillo md:text-4xl">{formatearPrecio(pedido.total)}</p>
      </div>
    </div>
    <div aria-hidden="true" className="h-1.5 bg-linear-to-r from-magenta via-magenta to-amarillo" />
  </header>
)

export default EncabezadoPedido
