import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Cargando from '../../components/comunes/Cargando.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import PagoMercadoPago from '../../components/compra/PagoMercadoPago.jsx'
import CajaConfianza from '../../components/confianza/CajaConfianza.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerPedidoParaPagar } from '../../services/cuentas.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { guardarUltimoPedido } from '../../utils/ultimoPedido.js'
import { BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.pagar

const Fila = ({ etiqueta, valor, fuerte = false }) => (
  <p className={`flex justify-between gap-3 ${fuerte ? 'font-titulos text-lg' : 'text-sm'}`}>
    <span>{etiqueta}</span>
    <span>{valor}</span>
  </p>
)

// Un producto del pedido: el diseño (o la foto del producto) y el detalle.
const ItemPedido = ({ item }) => (
  <li className="grid grid-cols-[5rem_1fr] gap-3 rounded-marca border border-gris-claro p-3 sm:grid-cols-[7rem_1fr]">
    {item.diseno_url || item.foto ? (
      <a href={item.diseno_url || item.foto} target="_blank" rel="noopener noreferrer">
        <img
          src={item.diseno_url || item.foto}
          alt={t.disenoDe.replace('{producto}', item.nombre)}
          className="aspect-square w-full rounded-marca border border-gris-claro object-contain"
        />
      </a>
    ) : (
      <span aria-hidden="true" className="aspect-square w-full rounded-marca bg-gris-claro" />
    )}
    <div className="grid content-start gap-1 text-sm">
      <p className="font-titulos text-base">{item.cantidad} × {item.nombre}</p>
      <p className="text-grafito">{[item.talle && `Talle ${item.talle}`, item.color].filter(Boolean).join(' · ')}</p>
      {item.nota && <p><strong>{t.nota}:</strong> {item.nota}</p>}
      <p className="font-bold text-magenta">{formatearPrecio(item.precio_unitario * item.cantidad)}</p>
    </div>
  </li>
)

// /pagar/:codigo?t=... : el cliente ve el pedido que armó el negocio (por
// ejemplo después de charlar por WhatsApp) y lo paga con Mercado Pago.
const PagarPedido = () => {
  const navegar = useNavigate()
  const { codigo } = useParams()
  const [parametros] = useSearchParams()
  const token = parametros.get('t') ?? ''
  const { cargando, datos: pedido, error } = useObtenerDatos(() => obtenerPedidoParaPagar(codigo, token), [codigo, token])

  const terminar = (resultado) => {
    guardarUltimoPedido({ codigo: pedido.codigo, email: pedido.email })
    navegar(`/pago/resultado?codigo=${encodeURIComponent(resultado.codigo)}`)
  }

  const contenido = () => {
    if (cargando) return <Cargando etiqueta={t.cargando} cantidad={2} />
    if (error) return <p role="alert" className="rounded-marca bg-white p-5 font-bold text-error shadow-tarjeta">{t.noValido}</p>
    const direccion = [pedido.direccion_envio, pedido.localidad, pedido.provincia].filter(Boolean).join(', ')
    const seguimiento = `/seguimiento?codigo=${encodeURIComponent(pedido.codigo)}&email=${encodeURIComponent(pedido.email)}`
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="grid h-fit gap-4 rounded-marca bg-white p-5 shadow-tarjeta">
          <p className="text-grafito">{t.bajada.replace('{nombre}', pedido.nombre_cliente.split(' ')[0])}</p>
          <ul className="grid gap-3">
            {pedido.items.map((item, indice) => <ItemPedido key={indice} item={item} />)}
          </ul>
          <p className="text-sm text-grafito">
            {pedido.tipo_entrega === 'envio' ? t.entregaEnvio.replace('{direccion}', direccion) : t.entregaRetiro}
          </p>
          <div className="grid gap-1 border-t border-gris-claro pt-3">
            <Fila etiqueta={t.subtotal} valor={formatearPrecio(pedido.subtotal)} />
            {Number(pedido.costo_envio) > 0 && <Fila etiqueta={t.envio} valor={formatearPrecio(pedido.costo_envio)} />}
            <Fila etiqueta={t.total} valor={formatearPrecio(pedido.total)} fuerte />
          </div>
        </div>
        <div className="grid h-fit gap-4">
          {pedido.pendiente ? (
            <>
              <CajaConfianza compacta />
              <div className="rounded-marca bg-white p-5 shadow-tarjeta">
                <PagoMercadoPago pedido={pedido} alTerminar={terminar} />
              </div>
            </>
          ) : (
            <div className="grid gap-4 rounded-marca bg-white p-5 shadow-tarjeta">
              <p role="status" className="font-bold text-exito">
                {pedido.estado === 'cancelado' || pedido.estado === 'pendiente_pago' ? t.noPendiente : t.yaPagado}
              </p>
              <Link to={seguimiento} className={BOTON_SECUNDARIO}>{t.seguir}</Link>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
      <h1 className="mb-4 text-2xl md:text-3xl">{t.titulo.replace('{codigo}', String(codigo).toUpperCase())}</h1>
      {contenido()}
    </section>
  )
}

export default PagarPedido
