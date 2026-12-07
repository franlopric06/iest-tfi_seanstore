import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import CampoContrasena from '../../components/cuenta/CampoContrasena.jsx'
import { restablecerContrasena } from '../../services/cuentas.js'
import { contrasenaValida, mensajeErrorAcceso } from '../../utils/validarCuenta.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.restablecer
const ta = textosCuenta.acceso

// /restablecer?token=...: llega desde el email de "recuperar contraseña".
const Restablecer = () => {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const token = parametros.get('token') ?? ''
  const [contrasena, setContrasena] = useState('')
  const [repetir, setRepetir] = useState('')
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const tokenValido = /^[a-f0-9]{64}$/.test(token)

  const enviar = async (evento) => {
    evento.preventDefault()
    const encontrados = {}
    if (!contrasenaValida(contrasena)) encontrados.contrasena = ta.errores.contrasena
    else if (contrasena !== repetir) encontrados.repetir = ta.errores.distintas
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return
    setEnviando(true)
    setErrorGeneral(null)
    try {
      await restablecerContrasena(token, contrasena)
      navegar('/mi-cuenta', { replace: true })
    } catch (error) {
      setErrorGeneral(mensajeErrorAcceso(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="mx-auto max-w-lg px-5 py-10">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
      <div className="rounded-marca bg-white p-6 shadow-tarjeta md:p-8">
        <h1 className="text-2xl">{t.titulo}</h1>
        {tokenValido ? (
          <form noValidate onSubmit={enviar} className="mt-4 grid gap-4">
            <CampoContrasena id="nueva-contrasena" etiqueta={ta.contrasena} ayuda={ta.contrasenaAyuda} autoComplete="new-password" value={contrasena} onChange={(evento) => setContrasena(evento.target.value)} error={errores.contrasena} />
            <CampoContrasena id="nueva-repetir" etiqueta={ta.repetir} autoComplete="new-password" value={repetir} onChange={(evento) => setRepetir(evento.target.value)} error={errores.repetir} />
            {errorGeneral && <p role="alert" className="text-sm font-bold text-error">{errorGeneral}</p>}
            <button type="submit" disabled={enviando} className={`${BOTON_PRIMARIO} w-full`}>
              {enviando ? ta.enviando : t.boton}
            </button>
          </form>
        ) : (
          <p role="alert" className="mt-4 font-bold text-error">{t.sinToken}</p>
        )}
        {(!tokenValido || errorGeneral) && (
          <Link to="/recuperar" className="mt-5 inline-block text-sm font-bold text-magenta underline-offset-4 hover:underline">
            {t.pedirOtro}
          </Link>
        )}
      </div>
    </section>
  )
}

export default Restablecer
