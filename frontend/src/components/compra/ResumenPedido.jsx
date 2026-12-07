import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra

// Tarjeta "Resumen del pedido": a la derecha en PC y abajo en celular.
// El total final lo calcula el servidor con los precios de la base.
const ResumenPedido = ({ items, subtotal, tipoEntrega, children }) => (
  <aside aria-labelledby="titulo-resumen" className="h-fit rounded-marca bg-white p-5 shadow-tarjeta lg:sticky lg:top-24">
    <h2 id="titulo-resumen" className="mb-3 text-lg">{t.checkout.resumen}</h2>
    <ul className="grid gap-2 border-b border-gris-claro pb-3 text-sm">
      {items.map((item) => (
        <li key={item.id} className="flex justify-between gap-3">
          <span>
            {item.cantidad} × {item.nombre}
          </span>
          <span className="shrink-0">{formatearPrecio(item.precio * item.cantidad)}</span>
        </li>
      ))}
    </ul>
    <p className="mt-3 text-sm text-grafito">
      {tipoEntrega === 'envio' ? t.checkout.envioACoordinar : t.checkout.retiroGratis}
    </p>
    <p className="mt-2 flex justify-between font-titulos text-lg">
      <span>{t.carrito.total}</span>
      <span>{formatearPrecio(subtotal)}</span>
    </p>
    {children}
  </aside>
)

export default ResumenPedido
