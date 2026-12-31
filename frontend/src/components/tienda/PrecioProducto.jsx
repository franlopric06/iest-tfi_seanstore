import formatearPrecio from '../../utils/formatearPrecio.js'
import { diaYMes, tieneDescuento } from '../../utils/descuento.js'
import textos from '../../data/textos.js'

const t = textos.descuento

// Precio del producto en la tarjeta y en el detalle. Con descuento muestra
// «Antes» con el precio tachado y «Ahora» con el nuevo en grande y, si tiene,
// hasta cuándo dura. En el detalle suma el «-20%» y cuánto se ahorra (en la
// tarjeta el porcentaje va sobre la foto). Sin descuento, solo el precio.
const PrecioProducto = ({ producto, grande = false }) => {
  const claseprecio = grande ? 'font-titulos text-3xl text-magenta' : 'text-lg font-bold text-magenta md:text-2xl'
  if (!tieneDescuento(producto)) {
    return (
      <p className="flex flex-wrap items-baseline gap-3">
        <span className={grande ? 'font-titulos text-2xl text-magenta' : claseprecio}>{formatearPrecio(producto.precio)}</span>
      </p>
    )
  }

  // «Antes» y «Ahora» son solo palabras (sin recuadro, para que no parezcan botones).
  const rotulo = grande ? 'text-sm' : 'text-xs'
  const ahorro = Number(producto.precio_anterior) - Number(producto.precio)
  return (
    <div className={`grid ${grande ? 'gap-1.5' : 'gap-0.5'}`}>
      <p className="flex flex-wrap items-center gap-2">
        <span className={`font-bold text-grafito ${rotulo}`}>{t.antes}</span>
        <s className={`text-grafito ${grande ? 'text-base' : 'text-xs md:text-sm'}`}>{formatearPrecio(producto.precio_anterior)}</s>
        {grande && (
          <span className="rounded-etiqueta bg-error px-2 py-0.5 text-sm font-extrabold text-white" aria-label={t.porcentaje.replace('{porcentaje}', producto.descuento)}>
            -{producto.descuento}%
          </span>
        )}
      </p>
      <p className="flex flex-wrap items-center gap-2">
        <span className={`font-extrabold text-magenta ${rotulo}`}>{t.ahora}</span>
        <span className={claseprecio}>{formatearPrecio(producto.precio)}</span>
      </p>
      {grande && (
        <p className="justify-self-start rounded-etiqueta bg-exito/12 px-2.5 py-0.5 text-sm font-extrabold text-exito">
          {t.ahorras.replace('{importe}', formatearPrecio(ahorro))}
        </p>
      )}
      {producto.descuento_hasta && <p className="text-xs text-grafito md:text-sm">{t.hasta.replace('{fecha}', diaYMes(producto.descuento_hasta))}</p>}
    </div>
  )
}

export default PrecioProducto
