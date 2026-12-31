import { Link } from 'react-router-dom'
import textos from '../../data/textos.js'
import rutaProductoHero from '../../utils/rutaProductoHero.js'

const t = textos.hero.telefonos

// Un teléfono del aro con la tienda abierta: la barra de la marca, la foto
// del producto, su nombre y el botón "Ver…". Todo el teléfono es el enlace.
// AroTelefonos lo ubica en el aro con ref (transform y brillo).
const TelefonoProducto = ({ producto, indice, ref }) => {
  const ver = t.ver.replace('{nombre}', producto.nombre.toLowerCase())
  return (
    <Link
      ref={ref}
      to={rutaProductoHero(producto)}
      data-telefono={indice}
      aria-label={ver}
      draggable="false"
      className="absolute left-[calc(var(--tel)/-2)] top-[calc(var(--tel)*-0.9)] h-[calc(var(--tel)*1.8)] md:top-[calc(var(--tel)*-1.01)] md:h-[calc(var(--tel)*2.02)] w-(--tel) rounded-[calc(var(--tel)*0.17)] bg-[#14101f] p-[calc(var(--tel)*0.055)] shadow-[inset_0_0_0_2px_#3d3452,0_10px_24px_rgb(0_0_0/0.45)] outline-none backface-hidden focus-visible:ring-3 focus-visible:ring-amarillo"
    >
      <span className="relative flex h-full flex-col overflow-hidden rounded-[calc(var(--tel)*0.125)] bg-fondo">
        <span aria-hidden="true" className="absolute left-1/2 top-1.5 z-10 h-[calc(var(--tel)*0.07)] w-[30%] -translate-x-1/2 rounded-full bg-[#14101f]" />
        <span className="flex items-center justify-between bg-violeta px-2 pb-1.5 pt-[calc(var(--tel)*0.15)] font-titulos text-[calc(var(--tel)*0.085)] text-white">
          Sean&apos;s Store
          <span aria-hidden="true" className="h-0.5 w-[calc(var(--tel)*0.1)] bg-magenta shadow-[0_4px_var(--color-magenta),0_-4px_var(--color-magenta)]" />
        </span>
        <img
          src={`/img/hero/${producto.foto}.webp`}
          alt=""
          width="480"
          height="480"
          loading={indice < 3 ? 'eager' : 'lazy'}
          draggable="false"
          className="aspect-square w-full object-cover"
        />
        <span className="grid flex-1 content-start gap-1 px-2 py-1.5 text-left">
          <span className="font-titulos text-[calc(var(--tel)*0.11)] leading-tight text-violeta">{producto.nombre}</span>
          <span className="hidden text-[calc(var(--tel)*0.075)] leading-snug text-grafito md:block">{producto.texto}</span>
          <span className="mt-0.5 justify-self-start rounded-etiqueta bg-magenta px-2 py-0.5 text-[calc(var(--tel)*0.08)] font-extrabold text-white">{ver}</span>
        </span>
      </span>
    </Link>
  )
}

export default TelefonoProducto
