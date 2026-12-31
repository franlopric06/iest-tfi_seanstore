import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowRightLeft } from 'lucide-react'
import Cargando from '../../components/comunes/Cargando.jsx'
import MensajeError from '../../components/comunes/MensajeError.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import EncabezadoPedido from '../../components/admin/EncabezadoPedido.jsx'
import PasosPedido from '../../components/admin/PasosPedido.jsx'
import DatosPedido from '../../components/admin/DatosPedido.jsx'
import ProductosPedido from '../../components/admin/ProductosPedido.jsx'
import CobrarPedido from '../../components/admin/CobrarPedido.jsx'
import NumeroSeguimiento from '../../components/admin/NumeroSeguimiento.jsx'
import VentanaConfirmar from '../../components/comunes/VentanaConfirmar.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { cambiarEstadoPedido, obtenerPedidoAdmin } from '../../services/compras.js'
import { BOTON_PELIGRO, BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosCompra.panel.detalle
const tp = textosPanelTienda.detalle

// /admin/pedidos/:id (RF36): franja con código, estado y total; los pasos del
// pedido; cliente, entrega y pago; los productos con los diseños para
// descargar y los botones para pasar al siguiente estado (manda el email).
const DetallePedido = () => {
  const { id } = useParams()
  const { cargando, datos, error, reintentar } = useObtenerDatos(() => obtenerPedidoAdmin(id), [id])
  const [actualizado, setActualizado] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [cancelando, setCancelando] = useState(false)

  if (cargando) return <Cargando etiqueta={t.cargando} cantidad={2} />
  if (error) return <MensajeError alReintentar={reintentar} />

  const pedido = { ...datos, ...actualizado }

  // Cancelar abre la ventana que pide el motivo; el resto cambia enseguida.
  const pasarA = async (estado, motivo) => {
    if (estado === 'cancelado' && !motivo) {
      setCancelando(true)
      return
    }
    setGuardando(true)
    setAviso(null)
    try {
      const nuevo = await cambiarEstadoPedido(pedido.id, estado, motivo)
      setActualizado(nuevo)
      setAviso({ ok: true, texto: t.guardado })
      setCancelando(false)
    } catch (errorCambio) {
      // Si falla al cancelar, el error se ve en la ventana (que queda abierta).
      if (motivo) throw errorCambio
      setAviso({ ok: false, texto: errorCambio.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <MetaPagina titulo={`${pedido.codigo} · ${t.seo}`} descripcion={t.seo} indexar={false} />
      <section className="mx-auto grid max-w-5xl gap-8 px-5 py-6">
        <EncabezadoPedido pedido={pedido} />
        <PasosPedido estado={pedido.estado} tipoEntrega={pedido.tipo_entrega} metodoPago={pedido.metodo_pago} motivo={pedido.motivo_cancelacion} />
        <DatosPedido pedido={pedido} />
        {(pedido.metodo_pago === 'en_local' ? pedido.estado === 'listo' : pedido.estado === 'pendiente_pago') && (
          <CobrarPedido
            pedido={pedido}
            alRegistrar={() => {
              setActualizado(null)
              reintentar()
            }}
          />
        )}
        {pedido.tipo_entrega === 'envio' && pedido.estado !== 'cancelado' && pedido.estado !== 'pendiente_pago' && (
          <NumeroSeguimiento key={pedido.id} pedido={pedido} />
        )}
        <div className="grid gap-3">
          <h2 className="text-xl">{t.productos}</h2>
          <ProductosPedido items={pedido.items ?? []} />
        </div>
        <div className="grid gap-3 rounded-marca border-l-4 border-magenta bg-magenta/5 p-5">
          <h2 className="flex items-center gap-2 text-lg">
            <ArrowRightLeft aria-hidden="true" size={20} className="text-magenta" />
            {t.cambiarEstado}
          </h2>
          {pedido.siguientes_estados?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {pedido.siguientes_estados.map((estado) => (
                <button
                  key={estado}
                  type="button"
                  disabled={guardando}
                  onClick={() => pasarA(estado)}
                  className={estado === 'cancelado' ? BOTON_PELIGRO : BOTON_PRIMARIO}
                >
                  {t.pasarA.replace('{estado}', textosCompra.estados[estado])}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-grafito">{t.sinCambios}</p>
          )}
          {pedido.metodo_pago === 'en_local' && pedido.estado === 'listo' && <p className="text-sm text-grafito">{tp.registrarArriba}</p>}
          <p role="status" className={`text-sm font-bold ${aviso?.ok ? 'text-exito' : 'text-error'}`}>{aviso?.texto}</p>
        </div>
      </section>
      <VentanaConfirmar
        abierta={cancelando}
        peligro
        titulo={t.tituloCancelar.replace('{codigo}', pedido.codigo)}
        texto={t.textoCancelar}
        motivo={{ etiqueta: t.motivo, ayuda: t.motivoAyuda, corto: t.motivoCorto }}
        textoConfirmar={t.confirmarCancelar}
        textoVolver={t.volverAtras}
        alConfirmar={(motivo) => pasarA('cancelado', motivo)}
        alCerrar={() => setCancelando(false)}
      />
    </>
  )
}

export default DetallePedido
