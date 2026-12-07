import { Link } from 'react-router-dom'
import ItemCarrito from '../../components/compra/ItemCarrito.jsx'
import ResumenPedido from '../../components/compra/ResumenPedido.jsx'
import EstadoVacio from '../../components/comunes/EstadoVacio.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import useCarrito from '../../hooks/useCarrito.js'
import textosCompra from '../../data/textosCompra.js'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'

const t = textosCompra.carrito

const Carrito = () => {
  const { items, subtotal } = useCarrito()

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
      <h1 className="mb-6 text-2xl md:text-3xl">{t.titulo}</h1>
      {items.length === 0 ? (
        <EstadoVacio frase={t.vacio} enlace={t.vacioEnlace} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <ul className="grid content-start gap-3">
            {items.map((item) => (
              <ItemCarrito key={item.id} item={item} />
            ))}
          </ul>
          <ResumenPedido items={items} subtotal={subtotal}>
            <p className="mt-2 text-xs text-grafito">{t.envioAparte}</p>
            <div className="mt-4 grid gap-2">
              <Link to="/checkout" className={BOTON_PRIMARIO}>
                {t.irAPagar}
              </Link>
              <Link to="/catalogo" className={BOTON_SECUNDARIO}>
                {t.seguir}
              </Link>
            </div>
          </ResumenPedido>
        </div>
      )}
    </section>
  )
}

export default Carrito
