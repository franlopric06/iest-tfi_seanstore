import SeccionFila from './SeccionFila.jsx'
import textos from '../../data/textos.js'

// Los más pedidos de la portada, en una fila que se desliza (como Ofertas).
const LosMasPedidos = ({ destacados }) => (
  <SeccionFila
    id="titulo-mas-pedidos"
    titulo={textos.masPedidos.titulo}
    raya="amarillo"
    enlace={{ to: '/catalogo', texto: textos.masPedidos.enlace }}
    productos={destacados}
  />
)

export default LosMasPedidos
