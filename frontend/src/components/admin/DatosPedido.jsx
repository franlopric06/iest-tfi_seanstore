import { Mail, MessageCircle, Phone, Store, Truck, User, Wallet } from 'lucide-react'
import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosCompra.panel.detalle
const tp = textosPanelTienda.detalle

const textoPago = (pedido) => {
  if (pedido.metodo_pago === 'en_local') return t.pagoLocal
  if (pedido.metodo_pago === 'manual') return tp.pagoManual.replace('{medio}', textosPanelTienda.medios[pedido.medio_pago_manual] ?? '')
  return pedido.mp_pago_id ? t.pagoMP.replace('{id}', pedido.mp_pago_id) : t.pagoMPPendiente
}

const direccion = (pedido) =>
  [pedido.direccion_envio, pedido.localidad, pedido.provincia, pedido.codigo_postal && `CP ${pedido.codigo_postal}`].filter(Boolean).join(', ')

// Un bloque con su ícono y su raya de color arriba (sin tarjetas).
const Bloque = ({ titulo, Icono, color, raya, children }) => (
  <div className={`grid content-start gap-2 border-t-4 pt-3 ${raya}`}>
    <h2 className="flex items-center gap-2 text-lg">
      <span aria-hidden="true" className={`grid size-9 place-items-center rounded-marca ${color}`}>
        <Icono size={18} />
      </span>
      {titulo}
    </h2>
    {children}
  </div>
)

// Cliente, entrega y pago, uno al lado del otro en la compu y apilados en el celu.
const DatosPedido = ({ pedido }) => {
  const telefono = String(pedido.telefono).replace(/\D/g, '')
  const envio = pedido.tipo_entrega === 'envio'
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Bloque titulo={t.cliente} Icono={User} color="bg-magenta/15 text-magenta" raya="border-magenta">
        <p className="font-bold">{pedido.nombre_cliente}</p>
        <a href={`mailto:${pedido.email}`} className="flex items-center gap-2 break-all text-sm text-violeta underline-offset-2 hover:text-magenta hover:underline">
          <Mail aria-hidden="true" size={15} className="shrink-0 text-grafito" />{pedido.email}
        </a>
        <p className="flex items-center gap-2 text-sm"><Phone aria-hidden="true" size={15} className="text-grafito" />{pedido.telefono}</p>
        <a
          href={`https://wa.me/${telefono}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-11 items-center gap-2 justify-self-start rounded-marca bg-whatsapp px-4 text-sm font-bold text-whatsapp-texto transition-opacity hover:opacity-90"
        >
          <MessageCircle aria-hidden="true" size={16} />{t.escribir}
        </a>
      </Bloque>
      <Bloque titulo={t.entrega} Icono={envio ? Truck : Store} color="bg-violeta/10 text-violeta" raya="border-violeta">
        <p>{envio ? t.envio.replace('{direccion}', direccion(pedido)) : t.retiro}</p>
        {envio && (
          <p className="text-sm text-grafito">{pedido.envio_a_coordinar ? tp.envioCoordinar : tp.envio.replace('{costo}', formatearPrecio(pedido.costo_envio))}</p>
        )}
      </Bloque>
      <Bloque titulo={t.pago} Icono={Wallet} color="bg-exito/15 text-exito" raya="border-exito">
        <p>{textoPago(pedido)}</p>
        {pedido.origen === 'a_medida' && (
          <p className="justify-self-start rounded-etiqueta bg-amarillo px-2 py-0.5 text-xs font-extrabold text-violeta">{tp.origenMedida}</p>
        )}
      </Bloque>
    </div>
  )
}

export default DatosPedido
