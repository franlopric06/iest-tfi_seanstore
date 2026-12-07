import { Trash2 } from 'lucide-react'
import useCarrito from '../../hooks/useCarrito.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.carrito

// Una fila del carrito: miniatura del diseño subido (o la foto del producto si
// es un diseño del catálogo), variante,
// cantidad editable y quitar.
const ItemCarrito = ({ item }) => {
  const { cambiar, quitar } = useCarrito()
  const variante = [item.talle && `Talle ${item.talle}`, item.color].filter(Boolean).join(' · ')
  const idCantidad = `cantidad-${item.id}`

  return (
    <li className="grid grid-cols-[4.5rem_1fr] gap-3 rounded-marca bg-white p-3 shadow-tarjeta sm:grid-cols-[5rem_1fr_auto]">
      {item.disenoUrl || item.foto?.url ? (
        <img
          src={item.disenoUrl || item.foto.url}
          alt={item.disenoUrl ? t.disenoDe.replace('{producto}', item.nombre) : item.foto.alt || item.nombre}
          className="aspect-square w-full rounded-marca border border-gris-claro object-contain"
        />
      ) : (
        <div aria-hidden="true" className="aspect-square w-full rounded-marca bg-gris-claro" />
      )}
      <div className="grid content-start gap-1">
        <p className="font-titulos">{item.nombre}</p>
        {variante && <p className="text-sm text-grafito">{variante}</p>}
        {item.nota && (
          <p className="text-sm text-grafito">
            {t.nota}: {item.nota}
          </p>
        )}
        <p className="font-bold text-magenta">{formatearPrecio(item.precio)}</p>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
        <div className="flex items-center gap-2">
          <label htmlFor={idCantidad} className="text-sm font-bold">
            {t.cantidad}
          </label>
          <input
            id={idCantidad}
            type="number"
            min="1"
            max={item.stock > 0 ? Math.min(item.stock, 500) : 500}
            defaultValue={item.cantidad}
            key={item.cantidad}
            onBlur={(evento) => cambiar(item.id, evento.target.value)}
            className="min-h-11 w-20 rounded-marca border border-gris-claro px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
          />
        </div>
        <button
          type="button"
          onClick={() => quitar(item.id)}
          aria-label={t.quitarAccesible.replace('{producto}', item.nombre)}
          className="inline-flex min-h-11 items-center gap-1 rounded-marca px-2 text-sm font-bold text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
          {t.quitar}
        </button>
      </div>
    </li>
  )
}

export default ItemCarrito
