import { useState } from 'react'
import { ListPlus, Type } from 'lucide-react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import SeccionFormulario from './SeccionFormulario.jsx'
import CampoFormulario, { CLASE_CAMPO } from './CampoFormulario.jsx'
import ProductosOferta from './ProductosOferta.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { guardarOfertas, obtenerOfertasAdmin, obtenerProductosAdmin } from '../../services/api.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.ofertas

const cargar = async () => {
  const [seccion, productos] = await Promise.all([obtenerOfertasAdmin(), obtenerProductosAdmin()])
  return { seccion, productos }
}

// Formulario de la sección: se arma con lo que vino de la API y se guarda entero.
const FormularioOfertas = ({ seccion, productos }) => {
  const [borrador, setBorrador] = useState({
    titulo: seccion.titulo ?? '',
    bajada: seccion.bajada ?? '',
    visible: Boolean(seccion.visible),
    ids: (seccion.productos ?? []).map((producto) => producto.id),
  })
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const cambiar = (campo, valor) => {
    setBorrador((actual) => ({ ...actual, [campo]: valor }))
    setAviso(null)
  }
  const seVe = borrador.visible && borrador.ids.length > 0
  const estado = seVe ? t.estadoVisible : !borrador.visible ? t.estadoOculta : t.estadoVacia

  const guardar = async (evento) => {
    evento.preventDefault()
    setGuardando(true)
    try {
      await guardarOfertas({ titulo: borrador.titulo, bajada: borrador.bajada, visible: borrador.visible, productos: borrador.ids })
      setAviso({ tipo: 'status', texto: t.guardado })
    } catch (error) {
      setAviso({ tipo: 'alert', texto: error.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} noValidate className="grid gap-8 pt-4">
      <SeccionFormulario id="ofertas-texto" titulo={t.bloqueTexto} Icono={Type} color="magenta" nivel={3}>
        <div className="grid gap-4 md:grid-cols-2">
          <CampoFormulario id="oferta-titulo" etiqueta={t.tituloSeccion}>
            <input id="oferta-titulo" maxLength={60} value={borrador.titulo} onChange={(evento) => cambiar('titulo', evento.target.value)} aria-describedby="oferta-titulo-ayuda" className={CLASE_CAMPO} />
            <span id="oferta-titulo-ayuda" className="text-xs">{t.tituloAyuda}</span>
          </CampoFormulario>
          <CampoFormulario id="oferta-bajada" etiqueta={t.bajadaSeccion}>
            <input id="oferta-bajada" maxLength={120} value={borrador.bajada} onChange={(evento) => cambiar('bajada', evento.target.value)} className={CLASE_CAMPO} />
          </CampoFormulario>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold text-violeta">
          <input type="checkbox" checked={borrador.visible} onChange={(evento) => cambiar('visible', evento.target.checked)} className="size-5 accent-magenta" />
          {t.visible}
        </label>
        <p aria-live="polite" className={`justify-self-start rounded-etiqueta px-3 py-1 text-sm font-bold ${seVe ? 'bg-exito/15 text-exito' : 'bg-gris-claro text-grafito'}`}>{estado}</p>
      </SeccionFormulario>
      <SeccionFormulario id="ofertas-productos" titulo={t.bloqueProductos} ayuda={t.productosAyuda} Icono={ListPlus} color="violeta" nivel={3}>
        <ProductosOferta ids={borrador.ids} productos={productos} alCambiar={(ids) => cambiar('ids', ids)} />
      </SeccionFormulario>
      <div className="flex flex-wrap items-center gap-3 border-t border-gris-claro pt-4">
        <button type="submit" disabled={guardando} className={BOTON_PRIMARIO}>{guardando ? t.guardando : t.guardar}</button>
        {aviso && <p role={aviso.tipo} className={`font-bold ${aviso.tipo === 'alert' ? 'text-error' : 'text-exito'}`}>{aviso.texto}</p>}
      </div>
    </form>
  )
}

// Pestaña «Ofertas» del panel: título, texto, si se ve y los productos.
const GestionOfertas = () => {
  const { cargando, datos, error, reintentar } = useObtenerDatos(cargar)
  if (cargando) return <Cargando etiqueta={t.cargando} cantidad={2} />
  if (error) return <MensajeError alReintentar={reintentar} />
  return <FormularioOfertas seccion={datos.seccion} productos={datos.productos} />
}

export default GestionOfertas
