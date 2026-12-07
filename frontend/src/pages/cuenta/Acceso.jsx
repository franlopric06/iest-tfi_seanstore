import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import Campo from '../../components/comunes/Campo.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import CampoContrasena from '../../components/cuenta/CampoContrasena.jsx'
import useCuenta from '../../hooks/useCuenta.js'
import useSesion from '../../hooks/useSesion.js'
import { crearCuenta, ingresarCliente } from '../../services/cuentas.js'
import { mensajeErrorAcceso, validarAcceso } from '../../utils/validarCuenta.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.acceso

// Solo se vuelve a rutas propias de la tienda (nunca a otro sitio).
const destinoSeguro = (volver) => (volver && /^\/(?!\/)/.test(volver) ? volver : '/mi-cuenta')

// /ingresar y /crear-cuenta: la misma pantalla con dos pestañas.
const Acceso = ({ modo }) => {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const { conectado } = useCuenta()
  const { sesion } = useSesion()
  const destino = destinoSeguro(parametros.get('volver'))
  const [datos, setDatos] = useState({ nombre: '', email: '', telefono: '', contrasena: '', repetir: '' })
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const crear = modo === 'crear'
  const sufijo = parametros.get('volver') ? `?volver=${encodeURIComponent(destino)}` : ''

  // El negocio con la sesión del panel abierta va directo al panel.
  if (sesion) return <Navigate to="/admin" replace />
  if (conectado) return <Navigate to={destino} replace />

  const cambiar = (campo) => (evento) => {
    setDatos((antes) => ({ ...antes, [campo]: evento.target.value }))
    setErrores((antes) => ({ ...antes, [campo]: undefined }))
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    const encontrados = validarAcceso({ modo, ...datos })
    setErrores(encontrados)
    setErrorGeneral(null)
    if (Object.keys(encontrados).length > 0) return
    setEnviando(true)
    try {
      if (crear) {
        await crearCuenta({
          nombre: datos.nombre.trim(),
          email: datos.email.trim(),
          telefono: datos.telefono.trim() || null,
          contrasena: datos.contrasena,
        })
      } else {
        const resultado = await ingresarCliente(datos.email.trim(), datos.contrasena)
        if (resultado?.admin) {
          navegar('/admin', { replace: true })
          return
        }
      }
      navegar(destino, { replace: true })
    } catch (error) {
      setErrorGeneral(mensajeErrorAcceso(error))
    } finally {
      setEnviando(false)
    }
  }

  const pestana = (activa) =>
    `flex min-h-11 flex-1 items-center justify-center rounded-marca font-titulos text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
      activa ? 'bg-violeta text-white' : 'text-violeta hover:bg-gris-claro'
    }`

  return (
    <section className="mx-auto grid max-w-5xl gap-6 px-5 py-10 md:grid-cols-[1fr_20rem] md:items-start">
      <MetaPagina titulo={t.seo[modo].titulo} descripcion={t.seo[modo].descripcion} indexar={false} />
      <div className="rounded-marca bg-white p-6 shadow-tarjeta md:p-8">
        <nav aria-label={t.ingresar} className="mb-6 flex gap-2 rounded-marca bg-gris-claro/60 p-1">
          <Link to={`/ingresar${sufijo}`} aria-current={!crear ? 'page' : undefined} className={pestana(!crear)}>
            {t.ingresar}
          </Link>
          <Link to={`/crear-cuenta${sufijo}`} aria-current={crear ? 'page' : undefined} className={pestana(crear)}>
            {t.crear}
          </Link>
        </nav>
        <h1 className="text-2xl">{crear ? t.tituloCrear : t.tituloIngresar}</h1>
        <p className="mb-5 mt-1 text-sm text-grafito">{crear ? t.bajadaCrear : t.bajadaIngresar}</p>
        <form noValidate onSubmit={enviar} className="grid gap-4">
          {crear && (
            <Campo id="acceso-nombre" etiqueta={t.nombre} autoComplete="name" maxLength={100} value={datos.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
          )}
          <Campo id="acceso-email" etiqueta={t.email} type="email" autoComplete="email" maxLength={120} value={datos.email} onChange={cambiar('email')} error={errores.email} />
          {crear && (
            <Campo id="acceso-telefono" etiqueta={t.telefono} type="tel" autoComplete="tel" maxLength={25} value={datos.telefono} onChange={cambiar('telefono')} />
          )}
          <CampoContrasena
            id="acceso-contrasena"
            etiqueta={t.contrasena}
            ayuda={crear ? t.contrasenaAyuda : undefined}
            autoComplete={crear ? 'new-password' : 'current-password'}
            value={datos.contrasena}
            onChange={cambiar('contrasena')}
            error={errores.contrasena}
          />
          {crear && (
            <CampoContrasena id="acceso-repetir" etiqueta={t.repetir} autoComplete="new-password" value={datos.repetir} onChange={cambiar('repetir')} error={errores.repetir} />
          )}
          {!crear && (
            <Link to="/recuperar" className="justify-self-start text-sm font-bold text-magenta underline-offset-4 hover:underline">
              {t.olvide}
            </Link>
          )}
          {errorGeneral && <p role="alert" className="text-sm font-bold text-error">{errorGeneral}</p>}
          <button type="submit" disabled={enviando} className={`${BOTON_PRIMARIO} w-full`}>
            {enviando ? t.enviando : crear ? t.botonCrear : t.botonIngresar}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-grafito">
          {crear ? t.yaTenes : t.noTenes}{' '}
          <Link to={`${crear ? '/ingresar' : '/crear-cuenta'}${sufijo}`} className="font-bold text-magenta underline-offset-4 hover:underline">
            {crear ? t.ingresaAca : t.crearla}
          </Link>
        </p>
      </div>
      <aside className="rounded-marca bg-violeta p-6 text-white shadow-tarjeta">
        <h2 className="text-lg text-white">{t.beneficiosTitulo}</h2>
        <ul className="mt-4 grid gap-3 text-sm">
          {t.beneficios.map((beneficio) => (
            <li key={beneficio} className="flex gap-2">
              <CheckCircle2 aria-hidden="true" size={20} className="shrink-0 text-amarillo" />
              {beneficio}
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-white/20 pt-4 text-sm text-white/85">{t.invitado}</p>
      </aside>
    </section>
  )
}

export default Acceso
