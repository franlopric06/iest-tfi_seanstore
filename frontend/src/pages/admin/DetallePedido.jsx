import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Download, MessageCircle } from 'lucide-react'
import Cargando from '../../components/comunes/Cargando.jsx'
import MensajeError from '../../components/comunes/MensajeError.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import EtiquetaEstado from '../../components/compra/EtiquetaEstado.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { cambiarEstadoPedido, obtenerPedidoAdmin } from '../../services/compras.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'
import CobrarPedido from '../../components/admin/CobrarPedido.jsx'
import NumeroSeguimiento from '../../components/admin/NumeroSeguimiento.jsx'

const t = textosCompra.panel.detalle
const tp = textosPanelTienda.detalle

const textoPago = (pedido) => {
  if (pedido.metodo_pago === 'en_local') return t.pagoLocal
  if (pedido.metodo_pago === 'manual') return tp.pagoManual.replace('{medio}', textosPanelTienda.medios[pedido.medio_pago_manual] ?? '')
  return pedido.mp_pago_id ? t.pagoMP.replace('{id}', pedido.mp_pago_id) : t.pagoMPPendiente
}

const direccion = (pedido) =>
  [pedido.direccion_envio, pedido.localidad, pedido.provincia, pedido.codigo_postal && `CP ${pedido.codigo_postal}`]
    .filter(Boolean)
    .join(', ')

// /admin/pedidos/:id (RF36): cliente, entrega, ítems con los diseños para
// descargar y los botones para pasar al siguiente estado (manda el email).
const DetallePedido = () => {
  const { id } = useParams()
  const { cargando, datos, error, reintentar } = useObtenerDatos(() => obtenerPedidoAdmin(id), [id])
  const [actualizado, setActualizado] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)

  if (cargando) return <Cargando etiqueta={t.cargando} cantidad={2} />
  if (error) return <MensajeError alReintentar={reintentar} />

  const pedido = { ...datos, ...actualizado }
  const telefono = String(pedido.telefono).replace(/\D/g, '')

  const pasarA = async (estado) => {
    if (estado === 'cancelado' && !window.confirm(t.confirmarCancelar.replace('{codigo}', pedido.codigo))) return
    setGuardando(true)
    setAviso(null)
    try {
      const nuevo = await cambiarEstadoPedido(pedido.id, estado)
      setActualizado(nuevo)
      setAviso({ ok: true, texto: t.guardado })
    } catch (errorCambio) {
      setAviso({ ok: false, texto: errorCambio.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-8">
      <MetaPagina titulo={`${pedido.codigo} · ${t.seo}`} descripcion={t.seo} indexar={false} />
      <Link to="/admin" className="mb-4 inline-flex min-h-11 items-center font-bold text-magenta underline-offset-4 hover:underline">← {t.volver}</Link>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl md:text-3xl">{pedido.codigo}</h1>
        <EtiquetaEstado estado={pedido.estado} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-marca bg-white p-4 shadow-tarjeta">
          <h2 className="mb-2 text-lg">{t.cliente}</h2>
          <p>{pedido.nombre_cliente}</p>
          <p><a href={`mailto:${pedido.email}`} className="text-magenta underline">{pedido.email}</a></p>
          <p>{pedido.telefono}</p>
          <a href={`https://wa.me/${telefono}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-whatsapp-texto underline">
            <MessageCircle aria-hidden="true" className="h-4 w-4" />{t.escribir}
          </a>
        </div>
        <div className="rounded-marca bg-white p-4 shadow-tarjeta">
          <h2 className="mb-2 text-lg">{t.entrega}</h2>
          <p>{pedido.tipo_entrega === 'envio' ? t.envio.replace('{direccion}', direccion(pedido)) : t.retiro}</p>
          {pedido.tipo_entrega === 'envio' && (
            <p className="mt-1 text-sm text-grafito">
              {pedido.envio_a_coordinar ? tp.envioCoordinar : tp.envio.replace('{costo}', formatearPrecio(pedido.costo_envio))}
            </p>
          )}
        </div>
        <div className="rounded-marca bg-white p-4 shadow-tarjeta">
          <h2 className="mb-2 text-lg">{t.pago}</h2>
          <p>{textoPago(pedido)}</p>
          {pedido.origen === 'a_medida' && <p className="mt-1 text-sm text-grafito">{tp.origenMedida}</p>}
          <p className="mt-2 font-titulos">{t.total}: {formatearPrecio(pedido.total)}</p>
        </div>
      </div>
      {pedido.estado === 'pendiente_pago' && <CobrarPedido
          pedido={pedido}
          alRegistrar={() => {
            setActualizado(null)
            reintentar()
          }}
        />}
      {pedido.tipo_entrega === 'envio' && pedido.estado !== 'cancelado' && pedido.estado !== 'pendiente_pago' && (
        <NumeroSeguimiento key={pedido.id} pedido={pedido} />
      )}
      <h2 className="mb-3 mt-8 text-xl">{t.productos}</h2>
      <ul className="grid gap-3">
        {(pedido.items ?? []).map((item) => (
          <li key={item.id} className="grid grid-cols-[5rem_1fr] gap-4 rounded-marca bg-white p-4 shadow-tarjeta sm:grid-cols-[6rem_1fr_auto]">
            {item.diseno_url || item.foto_producto ? (
              <img src={item.diseno_url || item.foto_producto} alt="" className="aspect-square w-full rounded-marca border border-gris-claro object-contain" />
            ) : (
              <div aria-hidden="true" className="aspect-square w-full rounded-marca bg-gris-claro" />
            )}
            <div>
              <p className="font-titulos">{item.cantidad} × {item.nombre}</p>
              <p className="text-sm text-grafito">{[item.talle && `Talle ${item.talle}`, item.color].filter(Boolean).join(' · ')}</p>
              {item.nota && <p className="mt-1 text-sm"><strong>{t.nota}:</strong> {item.nota}</p>}
              <p className="mt-1 text-sm">{formatearPrecio(item.precio_unitario)} c/u</p>
            </div>
            {item.diseno_url ? (
            <a
              href={item.diseno_url}
              target="_blank"
              rel="noopener noreferrer"
              download
              aria-label={t.descargarAccesible.replace('{producto}', item.nombre)}
              className={`${BOTON_SECUNDARIO} col-span-2 sm:col-span-1 sm:self-center`}
            >
              <Download aria-hidden="true" className="h-4 w-4" />{t.descargar}
            </a>
            ) : (
              <p className="col-span-2 text-sm text-grafito sm:col-span-1 sm:self-center">{t.disenoCatalogo}</p>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-8 rounded-marca bg-white p-4 shadow-tarjeta">
        <h2 className="mb-3 text-lg">{t.cambiarEstado}</h2>
        {pedido.siguientes_estados?.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {pedido.siguientes_estados.map((estado) => (
              <button
                key={estado}
                type="button"
                disabled={guardando}
                onClick={() => pasarA(estado)}
                className={estado === 'cancelado' ? BOTON_SECUNDARIO : BOTON_PRIMARIO}
              >
                {t.pasarA.replace('{estado}', textosCompra.estados[estado])}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-grafito">{t.sinCambios}</p>
        )}
        <p role="status" className={`mt-3 text-sm font-bold ${aviso?.ok ? 'text-exito' : 'text-error'}`}>{aviso?.texto}</p>
      </div>
    </section>
  )
}

export default DetallePedido
