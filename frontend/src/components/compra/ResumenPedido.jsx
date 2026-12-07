import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'
import SellosConfianza from '../confianza/SellosConfianza.jsx'

const t = textosCompra

// Tarjeta "Resumen del pedido": a la derecha en PC y abajo en celular.
// El total final lo calcula el servidor con los precios de la base.
// envio: { costo, aCoordinar } o null si todavía no eligió la provincia.
const textoEnvio = (tipoEntrega, envio) => {
  if (tipoEntrega !== 'envio') return [t.checkout.retiroGratis, null]
  if (!envio) return [t.checkout.envioElegiZona, null]
  if (envio.aCoordinar) return [t.checkout.envioACoordinar, null]
  return [t.checkout.envioLinea, formatearPrecio(envio.costo)]
}

const ResumenPedido = ({ items, subtotal, tipoEntrega, envio = null, children }) => {
  const [etiquetaEnvio, importeEnvio] = textoEnvio(tipoEntrega, envio)
  const total = subtotal + (tipoEntrega === 'envio' && envio ? envio.costo : 0)
  return (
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
    <p className="mt-3 flex justify-between text-sm">
      <span>{t.carrito.subtotal}</span>
      <span>{formatearPrecio(subtotal)}</span>
    </p>
    <p className="mt-1 flex justify-between text-sm text-grafito">
      <span>{etiquetaEnvio}</span>
      {importeEnvio && <span>{importeEnvio}</span>}
    </p>
    <p className="mt-2 flex justify-between font-titulos text-lg">
      <span>{t.carrito.total}</span>
      <span>{formatearPrecio(total)}</span>
    </p>
    {children}
    <SellosConfianza />
  </aside>
  )
}

export default ResumenPedido
