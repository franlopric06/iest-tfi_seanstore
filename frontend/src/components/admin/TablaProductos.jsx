import useEdicionRapida from '../../hooks/useEdicionRapida.js'
import textos from '../../data/textos.js'
import BotonesProducto from './BotonesProducto.jsx'
import FotoProductoAdmin from './FotoProductoAdmin.jsx'
import crearControlesEdicionRapida from './crearControlesEdicionRapida.jsx'
import { EtiquetaEstadoProducto, EtiquetaStock } from './EtiquetasProducto.jsx'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const TablaProductos = ({ productos, cambiandoId = null, alEditar, alCambiarEstado }) => {
  const edicion = useEdicionRapida()
  const etiquetas = textos.panel.productos

  const controles = (producto) =>
    crearControlesEdicionRapida({
      borrador: edicion.borradorDe(producto),
      etiquetas,
      resultado: edicion.resultadoDe(producto),
      sinCambios: !edicion.hayCambios(producto),
      stockPorVariante: Boolean(producto.tiene_variantes),
      alCambiar: (campo, valor) => edicion.actualizar(producto, campo, valor),
      alGuardar: () => edicion.guardar(producto),
    })

  const botones = (producto) => (
    <BotonesProducto
      producto={producto}
      ocupado={cambiandoId === producto.id}
      alEditar={alEditar}
      alCambiarEstado={alCambiarEstado}
    />
  )

  return (
    <div className="space-y-4">
      <div className="hidden overflow-x-auto md:block">
        <table aria-label="Productos" className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-gris-claro text-sm text-grafito">
              <th className="p-3" scope="col">{etiquetas.foto}</th>
              <th className="p-3" scope="col">{etiquetas.producto}</th>
              <th className="p-3" scope="col">{etiquetas.codigo}</th>
              <th className="p-3" scope="col">{etiquetas.categoria}</th>
              <th className="p-3" scope="col">{etiquetas.precio}</th>
              <th className="p-3" scope="col">{etiquetas.stock}</th>
              <th className="p-3" scope="col">{etiquetas.destacado}</th>
              <th className="p-3" scope="col">{etiquetas.estado}</th>
              <th className="p-3" scope="col">{etiquetas.accion}</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto) => {
              const [precio, stock, destacado, guardar] = controles(producto)
              return (
                <tr key={producto.id} className="border-b border-gris-claro align-middle">
                  <td className="p-3"><FotoProductoAdmin producto={producto} /></td>
                  <th className="p-3" scope="row">
                    <span className="block">{producto.nombre}</span>
                    <span className="mt-1 block"><EtiquetaStock stock={producto.stock} /></span>
                  </th>
                  <td className="p-3">{producto.codigo}</td>
                  <td className="p-3">{producto.categoria?.nombre}</td>
                  <td className="p-3">{precio}</td>
                  <td className="p-3">{stock}</td>
                  <td className="p-3">{destacado}</td>
                  <td className="p-3"><EtiquetaEstadoProducto activo={producto.activo} /></td>
                  <td className="p-3">
                    <div className="flex flex-col items-start gap-2">
                      {guardar}
                      {botones(producto)}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {/* En el celular: filas separadas por una línea, sin tarjetas. */}
      <ul aria-label={textosPanelTienda.productos.lista} className="flex flex-col divide-y divide-gris-claro border-y border-gris-claro md:hidden">
        {productos.map((producto) => (
          <li key={producto.id}>
            <article
              aria-label={textosPanelTienda.productos.fila.replace('{nombre}', producto.nombre)}
              className="flex flex-col gap-3 py-4"
            >
              <div className="flex items-center gap-3">
                <FotoProductoAdmin producto={producto} />
                <div className="min-w-0">
                  <h3 className="font-titulos text-base text-violeta">{producto.nombre}</h3>
                  <p className="text-sm text-grafito">{producto.codigo} · {producto.categoria?.nombre}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <EtiquetaStock stock={producto.stock} />
                    <EtiquetaEstadoProducto activo={producto.activo} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">{controles(producto)}</div>
              {botones(producto)}
            </article>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TablaProductos
