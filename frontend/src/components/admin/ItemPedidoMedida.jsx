import { Trash2 } from 'lucide-react'
import Campo from '../comunes/Campo.jsx'
import SubirDiseno from '../compra/SubirDiseno.jsx'
import { CAMPO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.medida

// Un producto del pedido a medida: qué producto, cuántos, a qué precio,
// color/talle, detalle y la imagen del diseño acordado.
const ItemPedidoMedida = ({ numero, item, productos, puedeQuitar, alCambiar, alQuitar }) => {
  const producto = productos.find((opcion) => String(opcion.id) === item.productoId)
  const id = (campo) => `medida-${numero}-${campo}`
  const cambiar = (campo) => (evento) => alCambiar({ ...item, [campo]: evento.target.value })

  const elegirProducto = (evento) => {
    const elegido = productos.find((opcion) => String(opcion.id) === evento.target.value)
    alCambiar({
      ...item,
      productoId: evento.target.value,
      // Precio de lista como punto de partida; se puede cambiar.
      precio: elegido?.precio != null ? String(Number(elegido.precio)) : item.precio,
      color: '',
      talle: '',
    })
  }

  const selector = (campo, etiqueta, opciones) => (
    <div className="grid gap-1">
      <label htmlFor={id(campo)} className="font-bold">{etiqueta}</label>
      <select id={id(campo)} value={item[campo]} onChange={cambiar(campo)} className={CAMPO}>
        <option value="">—</option>
        {opciones.map((opcion) => <option key={opcion} value={opcion}>{opcion}</option>)}
      </select>
    </div>
  )

  return (
    <fieldset className="grid gap-4 rounded-marca border border-gris-claro p-4">
      <legend className="px-1 font-titulos text-violeta">{t.numero.replace('{numero}', numero)}</legend>
      <div className="grid items-start gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <div className="grid gap-1">
          <label htmlFor={id('producto')} className="font-bold">{t.producto}</label>
          <select id={id('producto')} required value={item.productoId} onChange={elegirProducto} className={CAMPO}>
            <option value="">{t.elegirProducto}</option>
            {productos.map((opcion) => <option key={opcion.id} value={opcion.id}>{opcion.nombre}</option>)}
          </select>
        </div>
        <Campo id={id('cantidad')} etiqueta={t.cantidad} type="number" min="1" max="500" step="1" required value={item.cantidad} onChange={cambiar('cantidad')} />
        <Campo id={id('precio')} etiqueta={t.precio} type="number" min="1" step="0.01" required value={item.precio} onChange={cambiar('precio')} />
      </div>
      {producto && (
        <div className="grid gap-4 sm:grid-cols-2">
          {producto.colores?.length > 0 && selector('color', t.color, producto.colores)}
          {producto.talles?.length > 0 && selector('talle', t.talle, producto.talles)}
        </div>
      )}
      <Campo id={id('nota')} etiqueta={t.detalle} ayuda={t.detalleAyuda} multilinea maxLength={500} value={item.nota} onChange={cambiar('nota')} />
      <div className="grid gap-1">
        <p className="font-bold">{t.diseno}</p>
        <SubirDiseno diseno={item.diseno} alSubir={(diseno) => alCambiar({ ...item, diseno })} />
      </div>
      {puedeQuitar && (
        <button type="button" onClick={alQuitar} className="inline-flex min-h-11 items-center gap-2 justify-self-start text-sm font-bold text-error underline-offset-4 hover:underline">
          <Trash2 aria-hidden="true" size={16} />
          {t.quitarProducto.replace('{numero}', numero)}
        </button>
      )}
    </fieldset>
  )
}

export default ItemPedidoMedida
