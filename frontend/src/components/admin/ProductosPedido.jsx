import { Download, ImageIcon } from 'lucide-react'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosCompra.panel.detalle
const tp = textosPanelTienda.detalle

// Los productos del pedido: foto grande con la cantidad encima, talle y
// color como etiquetas, la nota del cliente resaltada y el diseño para bajar.
const ProductosPedido = ({ items }) => (
  <ul className="divide-y divide-gris-claro border-y border-gris-claro">
    {items.map((item) => {
      const foto = item.diseno_url || item.foto_producto
      const detalles = [item.talle && `Talle ${item.talle}`, item.color].filter(Boolean)
      return (
        <li key={item.id} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-center">
          <div className="relative">
            {foto ? (
              <img src={foto} alt="" className="aspect-square w-full rounded-marca bg-gris-claro object-cover" />
            ) : (
              <div aria-hidden="true" className="aspect-square w-full rounded-marca bg-gris-claro" />
            )}
            <span aria-hidden="true" className="absolute -right-2 -top-2 grid min-w-8 place-items-center rounded-etiqueta bg-magenta px-1.5 py-1 font-titulos text-sm text-white shadow-tarjeta">
              {item.cantidad}×
            </span>
          </div>
          <div className="grid content-start gap-1.5">
            <p className="font-titulos text-lg leading-tight">
              <span className="sr-only">{item.cantidad} × </span>{item.nombre}
            </p>
            {detalles.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {detalles.map((detalle) => (
                  <li key={detalle} className="rounded-etiqueta bg-gris-claro px-2 py-0.5 text-xs font-bold text-violeta">{detalle}</li>
                ))}
              </ul>
            )}
            {item.nota && (
              <p className="rounded-etiqueta border-l-4 border-amarillo bg-amarillo/15 px-3 py-1.5 text-sm"><strong>{t.nota}:</strong> {item.nota}</p>
            )}
            {Number(item.descuento) > 0 && item.precio_lista && (
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-etiqueta bg-error px-2 py-0.5 text-xs font-extrabold text-white">-{item.descuento}%</span>
                <s className="text-grafito">{tp.antes.replace('{precio}', formatearPrecio(item.precio_lista))}</s>
              </p>
            )}
            <p className="text-sm text-grafito">
              {tp.cadaUno.replace('{precio}', formatearPrecio(item.precio_unitario))} · {tp.subtotal}{' '}
              <strong className="text-violeta">{formatearPrecio(item.precio_unitario * item.cantidad)}</strong>
            </p>
          </div>
          {item.diseno_url ? (
            <a
              href={item.diseno_url}
              target="_blank"
              rel="noopener noreferrer"
              download
              aria-label={t.descargarAccesible.replace('{producto}', item.nombre)}
              className={`${BOTON_SECUNDARIO} col-span-2 sm:col-span-1`}
            >
              <Download aria-hidden="true" className="h-4 w-4" />{t.descargar}
            </a>
          ) : (
            <p className="col-span-2 inline-flex items-center gap-2 justify-self-start rounded-etiqueta bg-gris-claro px-3 py-1.5 text-sm font-bold text-grafito sm:col-span-1">
              <ImageIcon aria-hidden="true" size={16} />{t.disenoCatalogo}
            </p>
          )}
        </li>
      )
    })}
  </ul>
)

export default ProductosPedido
