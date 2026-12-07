import { Navigate, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import Cargando from '../../components/comunes/Cargando.jsx'
import EstadoVacio from '../../components/comunes/EstadoVacio.jsx'
import MensajeError from '../../components/comunes/MensajeError.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import MisDatos from '../../components/cuenta/MisDatos.jsx'
import PedidoCuenta from '../../components/cuenta/PedidoCuenta.jsx'
import useCuenta from '../../hooks/useCuenta.js'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerMisPedidos } from '../../services/cuentas.js'
import { BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.cuenta

// /mi-cuenta: datos del cliente y "Mis pedidos" (RF22).
const Contenido = ({ usuario, salir }) => {
  const navegar = useNavigate()
  const { cargando, datos: pedidos, error, reintentar } = useObtenerDatos(obtenerMisPedidos, [usuario.id])

  const listado = () => {
    if (cargando) return <Cargando etiqueta={t.cargando} cantidad={2} />
    if (error) return <MensajeError alReintentar={reintentar} />
    if (pedidos.length === 0) return <EstadoVacio frase={t.vacio} enlace={t.vacioEnlace} />
    return (
      <ul className="grid gap-4">
        {pedidos.map((pedido) => (
          <PedidoCuenta key={pedido.codigo} pedido={pedido} email={usuario.email} />
        ))}
      </ul>
    )
  }

  return (
    <section className="mx-auto max-w-5xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-grafito">{t.titulo}</p>
          <h1 className="text-2xl md:text-3xl">{t.hola.replace('{nombre}', usuario.nombre.split(' ')[0])}</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            salir()
            navegar('/')
          }}
          className={BOTON_SECUNDARIO}
        >
          <LogOut aria-hidden="true" size={18} />
          {t.salir}
        </button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div>
          <h2 className="mb-3 text-xl">{t.pedidos}</h2>
          {listado()}
        </div>
        <div className="h-fit lg:sticky lg:top-24">
          <MisDatos key={usuario.id} usuario={usuario} />
        </div>
      </div>
    </section>
  )
}

const MiCuenta = () => {
  const { usuario, salir } = useCuenta()
  if (!usuario) return <Navigate to="/ingresar?volver=/mi-cuenta" replace />
  return <Contenido usuario={usuario} salir={salir} />
}

export default MiCuenta
