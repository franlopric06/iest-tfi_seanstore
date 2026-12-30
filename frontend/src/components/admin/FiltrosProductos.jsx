import { Search } from 'lucide-react'
import MenuFiltros from '../comunes/MenuFiltros.jsx'
import textos from '../../data/textos.js'

const etiquetas = textos.panel.productos

const CLASE_CAMPO =
  'min-h-11 w-full rounded-marca border border-gris-claro bg-white px-3 text-grafito focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta'

// Buscador y filtros arriba de la tabla del panel. No guarda nada: avisa cada
// cambio con alCambiar y la lista se filtra en GestionProductos.
const FiltrosProductos = ({ filtros, categorias, alCambiar }) => {
  const cambiar = (campo) => (valor) => alCambiar({ ...filtros, [campo]: valor })

  return (
    <div role="search" className="flex items-center gap-2">
      <div className="relative flex-1">
        <label htmlFor="filtro-texto" className="sr-only">{etiquetas.buscar}</label>
        <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-grafito" />
        <input
          id="filtro-texto"
          type="search"
          placeholder={etiquetas.buscar}
          value={filtros.texto}
          onChange={(evento) => cambiar('texto')(evento.target.value)}
          className={`${CLASE_CAMPO} pl-10`}
        />
      </div>
      <MenuFiltros
        activos={(filtros.categoria ? 1 : 0) + (filtros.estado !== 'todos' ? 1 : 0)}
        secciones={[
          {
            id: 'categoria',
            titulo: etiquetas.filtroCategoria,
            valor: filtros.categoria,
            alCambiar: cambiar('categoria'),
            opciones: [
              { valor: '', texto: etiquetas.todasCategorias },
              ...categorias.map((categoria) => ({ valor: categoria, texto: categoria })),
            ],
          },
          {
            id: 'estado',
            titulo: etiquetas.filtroEstado,
            valor: filtros.estado,
            alCambiar: cambiar('estado'),
            opciones: [
              { valor: 'todos', texto: etiquetas.todos },
              { valor: 'activos', texto: etiquetas.soloActivos },
              { valor: 'ocultos', texto: etiquetas.soloOcultos },
            ],
          },
        ]}
      />
    </div>
  )
}

export default FiltrosProductos
