import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Cargando from '../../components/comunes/Cargando.jsx'
import MensajeError from '../../components/comunes/MensajeError.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import FormularioProducto from '../../components/admin/FormularioProducto.jsx'
import EnlaceVolver from '../../components/admin/EnlaceVolver.jsx'
import FotosProducto from '../../components/admin/FotosProducto.jsx'
import StockVariantes from '../../components/admin/StockVariantes.jsx'
import ElegirFotos from '../../components/admin/ElegirFotos.jsx'
import SeccionFormulario from '../../components/admin/SeccionFormulario.jsx'
import { Camera } from 'lucide-react'
import { subirPendientes } from '../../utils/fotosPendientes.js'
import useAvisoTemporal from '../../hooks/useAvisoTemporal.js'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { crearProducto, editarProducto, obtenerProductoAdmin, subirFotoProducto } from '../../services/api.js'
import textos from '../../data/textos.js'

const etiquetas = textos.panel.productos
// Al guardar o cancelar se vuelve al panel con la sección Productos abierta.
const LISTA = '/admin?seccion=productos'

// Pantalla propia para crear o editar un producto: /admin/productos/nuevo y
// /admin/productos/:id. Al tener su dirección, el botón «atrás» del navegador
// vuelve a la lista y se puede recargar sin perder el producto abierto.
const PantallaProducto = ({ id }) => {
  const esNuevo = id === 'nuevo'
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const { cargando, datos: producto, error, reintentar } = useObtenerDatos(
    () => (esNuevo ? Promise.resolve(null) : obtenerProductoAdmin(id)),
    [id],
  )

  // Fotos elegidas al crear: se suben recién cuando el producto existe.
  const [fotosNuevas, setFotosNuevas] = useState([])

  const guardar = async (datos) => {
    if (esNuevo) {
      const nuevo = await crearProducto(datos)
      const fallidas = await subirPendientes(fotosNuevas, (foto) => subirFotoProducto(nuevo.id, foto), datos.nombre)
      const texto = fallidas.length
        ? `${etiquetas.creado} ${textos.panel.fotos.noSubieron
            .replace('{nombres}', fallidas.map((foto) => foto.archivo.name).join(', '))
            .replace('{motivo}', fallidas.find((foto) => foto.error)?.error ?? '')}`.trim()
        : etiquetas.creado
      // Recién creado, se abre su pantalla de edición (stock por color y talle, más fotos).
      navegar(`/admin/productos/${nuevo.id}`, { replace: true, state: { aviso: { tipo: 'status', texto } } })
      return
    }
    await editarProducto(producto.id, datos)
    navegar(LISTA, { state: { aviso: { tipo: 'status', texto: etiquetas.actualizado } } })
  }

  const [aviso] = useAvisoTemporal(ubicacion.state?.aviso ?? null)
  // Total que devuelve la grilla de stock al guardarla (null: todavía no se guardó).
  const [stockGrilla, setStockGrilla] = useState(null)

  const contenido = () => {
    // Justo después de crear se cambia el id de la dirección: hasta que llegan los
    // datos del producto nuevo, se muestra la carga en vez del formulario anterior.
    const esperandoProducto = !esNuevo && !error && String(producto?.id) !== id
    if (cargando || esperandoProducto) return <Cargando etiqueta={etiquetas.cargandoProducto} cantidad={2} />
    if (error?.status === 404) return <p role="alert" className="text-grafito">{etiquetas.noEncontrado}</p>
    if (error) return <MensajeError alReintentar={reintentar} />
    return (
      <FormularioProducto
        key={esNuevo ? 'nuevo' : producto.id}
        producto={producto}
        guardar={guardar}
        onCancelar={() => navegar(LISTA)}
        stockPorVariante={Boolean(producto?.tiene_variantes) || stockGrilla !== null}
        stockTotal={stockGrilla}
        antesDeBotones={
          producto ? (
            <>
              <StockVariantes producto={producto} alGuardar={setStockGrilla} />
              <FotosProducto producto={producto} />
            </>
          ) : (
            <SeccionFormulario id="fotos-nuevas-titulo" titulo={textos.panel.fotos.titulo} ayuda={textos.panel.fotos.alGuardar} Icono={Camera} color="magenta" nivel={3}>
              <ElegirFotos fotos={fotosNuevas} alCambiar={setFotosNuevas} primeraEsPrincipal />
            </SeccionFormulario>
          )
        }
      />
    )
  }

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-8">
      <MetaPagina titulo={`${textos.panel.titulo} · Sean's Store`} descripcion={textos.panel.descripcion} indexar={false} />
      <EnlaceVolver seccion="productos" texto={etiquetas.volver} />
      {aviso && <p role="status" className="rounded-marca border-l-4 border-exito bg-exito/10 p-3 font-bold text-exito">{aviso.texto}</p>}
      {contenido()}
    </section>
  )
}

// Con key={id}, al pasar de /nuevo a /7 después de crear, la pantalla arranca de
// cero: vuelve a pedir el producto y toma el aviso nuevo de la navegación.
const EditarProducto = () => {
  const { id } = useParams()
  return <PantallaProducto key={id} id={id} />
}

export default EditarProducto
