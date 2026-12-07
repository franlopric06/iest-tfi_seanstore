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
      <EtiquetaEstado estado={pedido.estado} />
    </div>
    {pedido.estado === 'cancelado' ? (
      <p>{t.cancelado}</p>
    ) : (
      <LineaTiempo estado={pedido.estado} tipoEntrega={pedido.tipo_entrega} />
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
      <p className="mt-3 flex justify-between font-titulos">
        <span>{t.total}</span>
        <span>{formatearPrecio(pedido.total)}</span>
      </p>
    </div>
  </div>
)

export default DetalleSeguimiento
