import formatearPrecio from '../../utils/formatearPrecio.js'
import { diaYMes, tieneDescuento } from '../../utils/descuento.js'
import textos from '../../data/textos.js'

const t = textos.descuento

// Precio del producto en la tarjeta y en el detalle. Con descuento muestra el
// de antes tachado, el de ahora en grande y, si tiene, hasta cuándo dura.
// En el detalle suma la etiqueta «-20%» (en la tarjeta va sobre la foto).
const PrecioProducto = ({ producto, grande = false }) => {
  const precio = (
    <span className={grande ? 'font-titulos text-2xl text-magenta' : 'text-lg font-bold text-magenta md:text-2xl'}>
      {formatearPrecio(producto.precio)}
    </span>
  )
  if (!tieneDescuento(producto)) return <p className="flex flex-wrap items-baseline gap-3">{precio}</p>

  return (
    <div className="grid gap-0.5">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <s className={`text-grafito ${grande ? 'text-base' : 'text-xs md:text-sm'}`}>
          <span className="sr-only">{t.antes.replace('{precio}', '')}</span>
          {formatearPrecio(producto.precio_anterior)}
        </s>
        {grande && (
          <span className="rounded-etiqueta bg-error px-2 py-0.5 text-sm font-extrabold text-white" aria-label={t.porcentaje.replace('{porcentaje}', producto.descuento)}>
            -{producto.descuento}%
          </span>
        )}
      </p>
      <p>
        <span className="sr-only">{t.ahora.replace(' {precio}', ' ')}</span>
        {precio}
      </p>
      {producto.descuento_hasta && <p className="text-xs text-grafito">{t.hasta.replace('{fecha}', diaYMes(producto.descuento_hasta))}</p>}
    </div>
  )
}

export default PrecioProducto
