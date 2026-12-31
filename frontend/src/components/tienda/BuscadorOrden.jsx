import { useState } from 'react'
import { Search, X } from 'lucide-react'
import MenuFiltros from '../comunes/MenuFiltros.jsx'
import textos from '../../data/textos.js'
import textosCompra from '../../data/textosCompra.js'
import { CAMPO } from '../../utils/clasesTienda.js'

const t = textosCompra.catalogo
const tf = textosCompra.filtros

// Buscador y botón «Filtrar» del catálogo (RF03). La búsqueda se aplica al
// enviar (Enter o la lupa) para no pedir a la API con cada letra. Categoría y
// orden, y «Con descuento», van adentro del desplegable de «Filtrar»; los que están puestos se
// ven abajo como etiquetas que se pueden quitar.
// sufijo: la búsqueda y el orden actuales (?buscar=&orden=), para no perderlos
// al cambiar de categoría.
const BuscadorOrden = ({ busqueda, orden, categoria, conDescuento = false, sufijo = '', alBuscar, alOrdenar, alDescuento = () => {}, alQuitarCategoria }) => {
  const [texto, setTexto] = useState(busqueda)
  const categoriaElegida = textos.franja.categorias.find((c) => c.slug === categoria)
  const ordenElegido = t.ordenes.find((opcion) => opcion.valor === orden && orden)

  const secciones = [
    {
      id: 'mostrar',
      titulo: tf.mostrar,
      valor: conDescuento ? '1' : '',
      alCambiar: alDescuento,
      opciones: [
        { valor: '', texto: tf.todos },
        { valor: '1', texto: tf.conDescuento },
      ],
    },
    {
      id: 'categoria',
      titulo: tf.categoria,
      navegacion: textos.catalogo.filtro,
      valor: categoria ?? '',
      alCambiar: () => {},
      opciones: [
        { valor: '', texto: textos.catalogo.todos, enlace: `/catalogo${sufijo}` },
        ...textos.franja.categorias.map((c) => ({ valor: c.slug, texto: c.nombre, enlace: `/catalogo/${c.slug}${sufijo}` })),
      ],
    },
    { id: 'orden', titulo: tf.ordenar, valor: orden, alCambiar: alOrdenar, opciones: t.ordenes },
  ]
  const puestos = [
    conDescuento && { clave: 'descuento', texto: tf.conDescuento, quitar: () => alDescuento('') },
    categoriaElegida && { clave: 'categoria', texto: categoriaElegida.nombre, quitar: alQuitarCategoria },
    ordenElegido && { clave: 'orden', texto: ordenElegido.texto, quitar: () => alOrdenar('') },
  ].filter(Boolean)

  return (
    <div className="mb-6 grid gap-3">
      <div className="flex items-end gap-2">
        <form
          role="search"
          onSubmit={(evento) => {
            evento.preventDefault()
            alBuscar(texto.trim())
          }}
          className="grid flex-1 gap-1"
        >
          <label htmlFor="buscar-productos" className="sr-only">{t.buscar}</label>
          <div className="flex gap-2">
            <input
              id="buscar-productos"
              type="search"
              maxLength={60}
              placeholder={t.buscarAyuda}
              value={texto}
              onChange={(evento) => setTexto(evento.target.value)}
              className={CAMPO}
            />
            <button
              type="submit"
              aria-label={t.buscar}
              className="grid size-11 shrink-0 place-items-center rounded-marca bg-violeta text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
            >
              <Search aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </form>
        <MenuFiltros secciones={secciones} activos={puestos.length} />
      </div>
      {puestos.length > 0 && (
        <ul aria-label={tf.puestos} className="flex flex-wrap gap-2">
          {puestos.map((filtro) => (
            <li key={filtro.clave}>
              <button
                type="button"
                onClick={filtro.quitar}
                aria-label={tf.quitar.replace('{filtro}', filtro.texto)}
                className="inline-flex min-h-9 items-center gap-1 rounded-marca bg-magenta/15 px-3 text-sm font-bold text-magenta hover:bg-magenta hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
              >
                {filtro.texto}
                <X aria-hidden="true" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default BuscadorOrden
