import textos from '../../data/textos.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.productos
const POCOS = 5
const CLASE = 'inline-flex items-center rounded-etiqueta px-2.5 py-0.5 text-xs font-extrabold'

// Etiquetas de color de cada producto en el panel: el stock (verde si hay,
// amarillo si quedan pocos, rojo si no hay) y si se ve en la tienda o está oculto.
export const EtiquetaStock = ({ stock }) => {
  const cantidad = Number(stock) || 0
  if (cantidad === 0) return <span className={`${CLASE} bg-error text-white`}>{t.sinStock}</span>
  if (cantidad <= POCOS) {
    return <span className={`${CLASE} bg-amarillo text-violeta`}>{t.quedan.replace('{cantidad}', cantidad)}</span>
  }
  return <span className={`${CLASE} bg-exito text-white`}>{t.hayStock}</span>
}

export const EtiquetaEstadoProducto = ({ activo }) => (
  <span className={`${CLASE} ${activo ? 'bg-violeta text-white' : 'bg-gris-claro text-grafito'}`}>
    {activo ? textos.panel.productos.activo : textos.panel.productos.oculto}
  </span>
)
