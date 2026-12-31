import EtiquetaEstado from './EtiquetaEstado.jsx'
import LineaTiempo from './LineaTiempo.jsx'
import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.seguimiento

// Estado de un pedido: etiqueta, línea de tiempo y productos.
const DetalleSeguimiento = ({ pedido }) => (
  <div className="grid gap-5 rounded-marca bg-white p-5 shadow-tarjeta">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="font-titulos text-xl">{pedido.codigo}</p>
      <EtiquetaEstado estado={pedido.estado} metodoPago={pedido.metodo_pago} />
    </div>
    {pedido.numero_seguimiento && (
      <p className="rounded-marca bg-gris-claro/60 p-3 text-sm">
        {t.numeroCorreo} <strong className="select-all">{pedido.numero_seguimiento}</strong>
        <span className="mt-1 block text-grafito">{t.numeroCorreoAyuda}</span>
      </p>
    )}
    {pedido.estado === 'cancelado' || pedido.estado === 'devuelto' ? (
      <p>{t[pedido.estado]}</p>
    ) : (
      <LineaTiempo estado={pedido.estado} tipoEntrega={pedido.tipo_entrega} metodoPago={pedido.metodo_pago} />
    )}
    <div>
      <h2 className="mb-2 text-lg">{t.productos}</h2>
      <ul className="grid gap-1 text-sm">
        {(pedido.items ?? []).map((item, indice) => (
          <li key={indice} className="flex justify-between gap-3">
            <span>
              {item.cantidad} × {item.nombre}
              {[item.talle, item.color].filter(Boolean).length > 0 && ` (${[item.talle, item.color].filter(Boolean).join(' · ')})`}
            </span>
            <span>{formatearPrecio(item.precio_unitario * item.cantidad)}</span>
          </li>
        ))}
      </ul>
      {Number(pedido.costo_envio) > 0 && (
        <p className="mt-2 flex justify-between text-sm">
          <span>{t.envio}</span>
          <span>{formatearPrecio(pedido.costo_envio)}</span>
        </p>
      )}
      <p className="mt-3 flex justify-between font-titulos">
        <span>{t.total}</span>
        <span>{formatearPrecio(pedido.total)}</span>
      </p>
    </div>
  </div>
)

export default DetalleSeguimiento
