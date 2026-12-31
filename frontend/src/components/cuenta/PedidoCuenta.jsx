import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import EtiquetaEstado from '../compra/EtiquetaEstado.jsx'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { formatearFecha } from '../../utils/fechas.js'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.cuenta

// Un pedido en "Mis pedidos": estado, productos con su foto, total y acciones.
const PedidoCuenta = ({ pedido, email }) => {
  const seguimiento = `/seguimiento?codigo=${encodeURIComponent(pedido.codigo)}&email=${encodeURIComponent(email)}`
  return (
    <li className="grid gap-4 rounded-marca bg-white p-4 shadow-tarjeta md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-titulos text-lg">{t.pedido.replace('{codigo}', pedido.codigo)}</p>
          <p className="text-sm text-grafito">{t.fecha.replace('{fecha}', formatearFecha(pedido.creado_en))}</p>
        </div>
        <EtiquetaEstado estado={pedido.estado} metodoPago={pedido.metodo_pago} />
      </div>
      <ul className="grid gap-3">
        {(pedido.items ?? []).map((item, indice) => (
          <li key={indice} className="flex items-center gap-3">
            {item.foto ? (
              <img src={item.foto} alt="" width="56" height="56" loading="lazy" className="size-14 rounded-marca border border-gris-claro object-cover" />
            ) : (
              <span aria-hidden="true" className="size-14 rounded-marca bg-gris-claro" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{item.cantidad} × {item.nombre}</p>
              <p className="text-xs text-grafito">{[item.talle && `Talle ${item.talle}`, item.color].filter(Boolean).join(' · ')}</p>
            </div>
            {item.puede_resenar && (
              <Link to={`/producto/${item.slug}#opiniones`} className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-magenta underline-offset-4 hover:underline">
                <Star aria-hidden="true" size={16} />
                {t.opinar}
              </Link>
            )}
          </li>
        ))}
      </ul>
      {pedido.numero_seguimiento && (
        <p className="text-sm text-grafito">{t.seguimientoCorreo.replace('{numero}', pedido.numero_seguimiento)}</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gris-claro pt-3">
        <p className="font-titulos">{t.total}: {formatearPrecio(pedido.total)}</p>
        <div className="flex flex-wrap gap-2">
          {pedido.enlace_pago && (
            <Link to={pedido.enlace_pago} className={BOTON_PRIMARIO}>{t.pagar}</Link>
          )}
          <Link to={seguimiento} className={BOTON_SECUNDARIO}>{t.verSeguimiento}</Link>
        </div>
      </div>
    </li>
  )
}

export default PedidoCuenta
