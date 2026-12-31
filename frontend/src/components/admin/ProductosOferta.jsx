import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import ListaDesplegable from '../comunes/ListaDesplegable.jsx'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.ofertas
const MAXIMO = 24
const MINI = 'grid size-10 shrink-0 place-items-center rounded-marca text-violeta transition-colors hover:bg-gris-claro disabled:invisible focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta'

const detalle = (producto) =>
  [
    Number(producto.descuento) > 0 ? `-${producto.descuento}% · ${formatearPrecio(producto.precio_final)}` : `${formatearPrecio(producto.precio)} · ${t.sinDescuento}`,
    !producto.activo && t.oculto,
  ]
    .filter(Boolean)
    .join(' · ')

// Productos de la sección de ofertas: agregar de a uno o todos los que tienen
// descuento, cambiar el orden con las flechas y quitar. ids: en el orden en
// que se muestran; productos: la lista del panel (para nombres, fotos y precios).
const ProductosOferta = ({ ids, productos, alCambiar }) => {
  const [elegido, setElegido] = useState('')
  const porId = new Map(productos.map((producto) => [producto.id, producto]))
  const libres = productos.filter((producto) => !ids.includes(producto.id))
  const lleno = ids.length >= MAXIMO

  const mover = (indice, paso) => {
    const nuevos = [...ids]
    ;[nuevos[indice], nuevos[indice + paso]] = [nuevos[indice + paso], nuevos[indice]]
    alCambiar(nuevos)
  }
  const agregarConDescuento = () =>
    alCambiar([...ids, ...libres.filter((producto) => Number(producto.descuento) > 0).map((producto) => producto.id)].slice(0, MAXIMO))

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="grid min-w-56 flex-1 gap-1 text-sm text-grafito">
          <label htmlFor="oferta-agregar" className="font-bold">{t.agregarProducto}</label>
          <ListaDesplegable
            id="oferta-agregar"
            valor={elegido}
            alCambiar={setElegido}
            textoVacio={t.elegirProducto}
            deshabilitada={lleno || libres.length === 0}
            opciones={libres.map((producto) => ({ valor: String(producto.id), texto: producto.nombre + (Number(producto.descuento) > 0 ? ` (-${producto.descuento}%)` : '') }))}
          />
        </div>
        <button
          type="button"
          disabled={!elegido || lleno}
          onClick={() => {
            alCambiar([...ids, Number(elegido)])
            setElegido('')
          }}
          className={BOTON_SECUNDARIO}
        >
          <Plus aria-hidden="true" size={18} />
          {t.agregar}
        </button>
        <button type="button" disabled={lleno || !libres.some((producto) => Number(producto.descuento) > 0)} onClick={agregarConDescuento} className={BOTON_SECUNDARIO}>
          {t.agregarConDescuento}
        </button>
      </div>
      {ids.length === 0 ? (
        <p className="rounded-marca bg-fondo p-3 text-sm text-grafito">{t.sinElegidos}</p>
      ) : (
        <ol className="grid gap-2">
          {ids.map((id, indice) => {
            const producto = porId.get(id)
            if (!producto) return null
            return (
              <li key={id} className="flex items-center gap-3 rounded-marca border border-gris-claro bg-white p-2">
                {producto.foto?.url ? (
                  <img src={producto.foto.url} alt="" className="size-12 shrink-0 rounded-etiqueta bg-gris-claro object-cover" />
                ) : (
                  <span aria-hidden="true" className="size-12 shrink-0 rounded-etiqueta bg-gris-claro" />
                )}
                <span className="grid min-w-0 flex-1">
                  <strong className="truncate">{producto.nombre}</strong>
                  <span className="text-sm text-grafito">{detalle(producto)}</span>
                </span>
                <button type="button" aria-label={t.subir.replace('{producto}', producto.nombre)} disabled={indice === 0} onClick={() => mover(indice, -1)} className={MINI}>
                  <ArrowUp aria-hidden="true" size={18} />
                </button>
                <button type="button" aria-label={t.bajar.replace('{producto}', producto.nombre)} disabled={indice === ids.length - 1} onClick={() => mover(indice, 1)} className={MINI}>
                  <ArrowDown aria-hidden="true" size={18} />
                </button>
                <button
                  type="button"
                  aria-label={t.quitar.replace('{producto}', producto.nombre)}
                  onClick={() => alCambiar(ids.filter((otro) => otro !== id))}
                  className="inline-flex min-h-10 items-center gap-1 rounded-marca border-2 border-error px-3 text-sm font-bold text-error hover:bg-error hover:text-white"
                >
                  <X aria-hidden="true" size={16} />
                  <span className="hidden sm:inline">{t.quitarCorto}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

export default ProductosOferta
