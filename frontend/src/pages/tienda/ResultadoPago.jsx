import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DetalleSeguimiento from '../../components/compra/DetalleSeguimiento.jsx'
import Cargando from '../../components/comunes/Cargando.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import useCarrito from '../../hooks/useCarrito.js'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { seguirPedido } from '../../services/compras.js'
import { leerUltimoPedido } from '../../utils/ultimoPedido.js'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.resultado

const mensajeSegun = (pedido) => {
  if (pedido.estado === 'cancelado') return t.cancelado
  if (pedido.metodo_pago === 'en_local' && pedido.estado === 'pendiente_pago') return t.enLocal
  if (pedido.estado === 'pendiente_pago') return t.pendiente
  return t.aprobado
}

// /pago/resultado (RF17): solo MUESTRA el estado del pedido; nunca cambia nada
// en la base (eso lo hace el servidor con Mercado Pago, 10-SEGURIDAD.md).
const ResultadoPago = () => {
  const [parametros] = useSearchParams()
  const codigo = (parametros.get('codigo') ?? '').toUpperCase()
  const guardado = leerUltimoPedido()
  const email = guardado?.codigo === codigo ? guardado.email : null
  const { vaciar } = useCarrito()

  const { cargando, datos: pedido, error, reintentar } = useObtenerDatos(
    () => (email ? seguirPedido(codigo, email) : Promise.resolve(null)),
    [codigo, email],
  )

  // Si volvió de pagar en el sitio de Mercado Pago y quedó pagado, se vacía el carrito.
  const pagado = pedido && pedido.estado !== 'pendiente_pago' && pedido.estado !== 'cancelado'
  useEffect(() => {
    if (pagado) vaciar()
  }, [pagado, vaciar])

  const enlaceSeguimiento = `/seguimiento?codigo=${encodeURIComponent(codigo)}${email ? `&email=${encodeURIComponent(email)}` : ''}`

  return (
    <section className="mx-auto max-w-2xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
      <h1 className="mb-2 text-2xl md:text-3xl">{t.titulo}</h1>
      {codigo && (
        <p className="mb-5">
          {t.codigo}: <strong className="font-titulos text-magenta">{codigo}</strong>
        </p>
      )}
      {cargando ? (
        <Cargando etiqueta={textosCompra.seguimiento.buscando} cantidad={1} />
      ) : pedido ? (
        <div className="grid gap-4">
          <p role="status" className="text-lg font-bold">{mensajeSegun(pedido)}</p>
          {pedido.estado !== 'pendiente_pago' && <p>{t.email}</p>}
          <DetalleSeguimiento pedido={pedido} />
        </div>
      ) : (
        <p>{error ? error.message : t.sinDatos}</p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        {pedido?.estado === 'pendiente_pago' && (
          <button type="button" onClick={reintentar} className={BOTON_SECUNDARIO}>
            {t.revisar}
          </button>
        )}
        <Link to={enlaceSeguimiento} className={BOTON_PRIMARIO}>
          {t.seguir}
        </Link>
      </div>
    </section>
  )
}

export default ResultadoPago
