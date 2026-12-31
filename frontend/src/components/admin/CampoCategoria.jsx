import ListaDesplegable from '../comunes/ListaDesplegable.jsx'
import CampoFormulario from './CampoFormulario.jsx'
import NuevaCategoria from './NuevaCategoria.jsx'
import textos from '../../data/textos.js'

const etiquetas = textos.panel.formulario
const ID = 'producto-categoria_id'

// Categoría del producto: la lista con las que hay, un aviso si no cargaron
// (con «Reintentar») y «+ Nueva categoría» para crear una ahí mismo, que
// queda elegida. categorias: lo que devuelve useObtenerDatos(obtenerCategorias).
const CampoCategoria = ({ valor, aviso, categorias, alCambiar }) => (
  <CampoFormulario id={ID} etiqueta={etiquetas.categoria} aviso={aviso}>
    <ListaDesplegable
      id={ID}
      valor={valor}
      alCambiar={alCambiar}
      textoVacio={categorias.cargando ? etiquetas.cargandoCategorias : etiquetas.seleccionarCategoria}
      deshabilitada={categorias.cargando || Boolean(categorias.error)}
      invalida={Boolean(aviso)}
      describedBy={aviso ? `${ID}-aviso` : undefined}
      opciones={(categorias.datos ?? []).map((categoria) => ({ valor: String(categoria.id), texto: categoria.nombre }))}
    />
    {categorias.error && (
      <p role="alert" className="flex flex-wrap items-center gap-2 text-sm text-grafito">
        {etiquetas.errorCategorias}
        <button type="button" onClick={categorias.reintentar} className="min-h-11 rounded-marca px-3 font-bold text-violeta underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta">
          {etiquetas.reintentar}
        </button>
      </p>
    )}
    <NuevaCategoria
      alCrear={(nueva) => {
        categorias.reintentar()
        alCambiar(String(nueva.id))
      }}
    />
  </CampoFormulario>
)

export default CampoCategoria
