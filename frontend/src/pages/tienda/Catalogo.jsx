import { useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Cargando from '../../components/comunes/Cargando.jsx'
import EstadoVacio from '../../components/comunes/EstadoVacio.jsx'
import MensajeError from '../../components/comunes/MensajeError.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import BuscadorOrden from '../../components/tienda/BuscadorOrden.jsx'
import TarjetaProducto from '../../components/tienda/TarjetaProducto.jsx'
import VolverAtras from '../../components/tienda/VolverAtras.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerProductos } from '../../services/api.js'
import textos from '../../data/textos.js'
import { URL_SITIO } from '../../data/sitio.js'
import textosCompra from '../../data/textosCompra.js'

const Catalogo = () => {
  const { slug } = useParams()
  const [parametros, setParametros] = useSearchParams()
  const navegar = useNavigate()
  const buscar = parametros.get('buscar') ?? ''
  const orden = parametros.get('orden') ?? ''
  const conDescuento = parametros.get('descuento') === '1'

  // La búsqueda y el orden viven en la dirección (?buscar=&orden=) para poder
  // compartir el enlace o volver atrás sin perderlos.
  const cambiarParametro = (clave, valor) => {
    const nuevos = new URLSearchParams(parametros)
    if (valor) nuevos.set(clave, valor)
    else nuevos.delete(clave)
    setParametros(nuevos)
  }

  const opciones = { ...(slug && { categoria: slug }), ...(buscar && { buscar }), ...(orden && { orden }), ...(conDescuento && { descuento: true }) }
  const pedir = Object.keys(opciones).length > 0 ? () => obtenerProductos(opciones) : () => obtenerProductos()
  const { cargando, datos: productos, error, reintentar } = useObtenerDatos(pedir, [slug, buscar, orden, conDescuento])

  const categoria = textos.franja.categorias.find((c) => c.slug === slug)
  const seo = (categoria && textos.catalogo.seoCategorias[slug]) || textos.catalogo.seo

  const jsonLd = useMemo(() => {
    const itemListElement = [
      ...textos.catalogo.migas.map((miga, indice) => ({
        '@type': 'ListItem',
        position: indice + 1,
        name: miga.nombre,
        item: URL_SITIO + miga.ruta,
      })),
      {
        '@type': 'ListItem',
        position: textos.catalogo.migas.length + 1,
        name: textos.catalogo.titulo,
        item: `${URL_SITIO}/catalogo`,
      },
    ]
    if (categoria) {
      itemListElement.push({
        '@type': 'ListItem',
        position: itemListElement.length + 1,
        name: categoria.nombre,
        item: `${URL_SITIO}/catalogo/${categoria.slug}`,
      })
    }
    return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement }
  }, [categoria])

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16">
      <MetaPagina titulo={seo.titulo} descripcion={seo.descripcion} jsonLd={jsonLd} />
      <div className="pt-4 md:pt-6">
        <VolverAtras texto={textos.catalogo.volver} />
      </div>
      <h1 className="pt-2 pb-6 font-titulos text-2xl md:text-3xl">{textos.catalogo.titulo}</h1>
      <BuscadorOrden
        key={buscar}
        busqueda={buscar}
        orden={orden}
        categoria={slug}
        conDescuento={conDescuento}
        alDescuento={(valor) => cambiarParametro('descuento', valor)}
        sufijo={parametros.toString() ? `?${parametros}` : ''}
        alBuscar={(texto) => cambiarParametro('buscar', texto)}
        alOrdenar={(valor) => cambiarParametro('orden', valor)}
        alQuitarCategoria={() => navegar(`/catalogo${parametros.toString() ? `?${parametros}` : ''}`)}
      />
      {cargando ? (
        <Cargando etiqueta={textos.catalogo.cargando} />
      ) : error ? (
        <MensajeError alReintentar={reintentar} />
      ) : (
        <>
          {Array.isArray(productos) && productos.length === 0 && (
            <EstadoVacio
              frase={
                buscar
                  ? textosCompra.catalogo.sinResultados.replace('{busqueda}', buscar)
                  : conDescuento
                    ? textosCompra.filtros.sinDescuentos
                    : textos.catalogo.vacio.frase
              }
              enlace={buscar ? textosCompra.catalogo.limpiar : textos.catalogo.vacio.enlace}
            />
          )}
          {Array.isArray(productos) && productos.length > 0 && (
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {productos.map((producto, indice) => (
                <li key={producto.slug}>
                  <TarjetaProducto producto={producto} prioridad={indice < 2} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}

export default Catalogo
