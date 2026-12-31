import { useSearchParams } from 'react-router-dom'
import GestionProductos from '../../components/admin/GestionProductos.jsx'
import EditorTaller from '../../components/admin/EditorTaller.jsx'
import GestionPedidos from '../../components/admin/GestionPedidos.jsx'
import GestionArrepentimientos from '../../components/admin/GestionArrepentimientos.jsx'
import GestionClientes from '../../components/admin/GestionClientes.jsx'
import GestionResenas from '../../components/admin/GestionResenas.jsx'
import GestionEnvios from '../../components/admin/GestionEnvios.jsx'
import GestionOfertas from '../../components/admin/GestionOfertas.jsx'
import BalanceVentas from '../../components/admin/BalanceVentas.jsx'
import EncabezadoPanel from '../../components/admin/EncabezadoPanel.jsx'
import PestanasPanel from '../../components/admin/PestanasPanel.jsx'
import TituloSeccion from '../../components/admin/TituloSeccion.jsx'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import textos from '../../data/textos.js'

// texto: lo que dice la pestaña · titulo: el título grande de la sección.
const tp = textosPanelTienda
const PESTANAS = [
  { id: 'pedidos', texto: textosCompra.panel.pedidos.titulo, titulo: textosCompra.panel.pedidos.titulo },
  { id: 'balance', texto: tp.pestanas.balance, titulo: tp.balance.titulo, bajada: tp.balance.bajada },
  { id: 'productos', texto: textos.panel.pestañas.productos, titulo: textos.panel.pestañas.productos },
  { id: 'ofertas', texto: tp.pestanas.ofertas, titulo: tp.ofertas.titulo, bajada: tp.ofertas.bajada },
  { id: 'clientes', texto: tp.pestanas.clientes, titulo: tp.clientes.titulo, bajada: tp.clientes.bajada },
  { id: 'resenas', texto: tp.pestanas.resenas, titulo: tp.resenas.titulo, bajada: tp.resenas.bajada },
  { id: 'envios', texto: tp.pestanas.envios, titulo: tp.envios.titulo, bajada: tp.envios.bajada },
  { id: 'taller', texto: textos.panel.pestañas.taller, titulo: textos.panel.pestañas.taller },
  {
    id: 'arrepentimientos',
    texto: textosCompra.panel.arrepentimientos.titulo,
    titulo: textosCompra.panel.arrepentimientos.titulo,
  },
]

// Contenido de cada sección. Productos y Nuestro taller quedan montados (para
// no perder lo que se estaba editando); el resto se carga al abrirlo.
const SIEMPRE_MONTADAS = ['productos', 'taller']
const CONTENIDO = {
  pedidos: GestionPedidos,
  balance: BalanceVentas,
  productos: GestionProductos,
  clientes: GestionClientes,
  resenas: GestionResenas,
  envios: GestionEnvios,
  taller: EditorTaller,
  arrepentimientos: GestionArrepentimientos,
  ofertas: GestionOfertas,
}

const Panel = () => {
  // La sección elegida queda en la dirección (/admin?seccion=productos), así
  // al volver de un producto o de un pedido se abre la misma sección.
  const [parametros, setParametros] = useSearchParams()
  const pedida = parametros.get('seccion')
  const pestanaActiva = CONTENIDO[pedida] ? pedida : 'pedidos'
  const setPestanaActiva = (id) => setParametros({ seccion: id }, { replace: true })

  return (
    <>
      <MetaPagina
        titulo={`${textos.panel.titulo} · Sean's Store`}
        descripcion={textos.panel.descripcion}
        indexar={false}
      />
      <EncabezadoPanel titulo={textos.panel.titulo} bajada={textosPanelTienda.bajadaPanel} />
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-5">
        <PestanasPanel
          pestanas={PESTANAS}
          activa={pestanaActiva}
          etiqueta={textos.panel.pestañas.etiqueta}
          alElegir={setPestanaActiva}
        />
        {PESTANAS.map(({ id, titulo, bajada }) => {
          const Contenido = CONTENIDO[id]
          const visible = pestanaActiva === id
          return (
            <div
              key={id}
              id={`panel-${id}`}
              role="tabpanel"
              aria-labelledby={`tab-${id}`}
              tabIndex={0}
              hidden={!visible}
              className="pt-4 focus-visible:outline-none"
            >
              <TituloSeccion seccion={id} titulo={titulo} bajada={bajada} />
              {(visible || SIEMPRE_MONTADAS.includes(id)) && <Contenido />}
            </div>
          )
        })}
      </section>
    </>
  )
}

export default Panel
