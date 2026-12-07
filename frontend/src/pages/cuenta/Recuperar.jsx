import { useState } from 'react'
import { Link } from 'react-router-dom'
import Campo from '../../components/comunes/Campo.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import { pedirRecuperacion } from '../../services/cuentas.js'
import { mensajeErrorAcceso } from '../../utils/validarCuenta.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.recuperar

// /recuperar: pide el enlace para cambiar la contraseña. Responde lo mismo
// exista o no la cuenta, para no dar pistas de qué emails están registrados.
const Recuperar = () => {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (evento) => {
    evento.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await pedirRecuperacion(email.trim())
      setEnviado(true)
    } catch (errorPedido) {
      setError(mensajeErrorAcceso(errorPedido))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="mx-auto max-w-lg px-5 py-10">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
      <div className="rounded-marca bg-white p-6 shadow-tarjeta md:p-8">
        <h1 className="text-2xl">{t.titulo}</h1>
        {enviado ? (
          <p role="status" className="mt-4 font-bold text-exito">{t.enviado}</p>
        ) : (
          <form noValidate onSubmit={enviar} className="mt-4 grid gap-4">
            <p className="text-sm text-grafito">{t.bajada}</p>
            <Campo id="recuperar-email" etiqueta={textosCuenta.acceso.email} type="email" autoComplete="email" required value={email} onChange={(evento) => setEmail(evento.target.value)} />
            {error && <p role="alert" className="text-sm font-bold text-error">{error}</p>}
            <button type="submit" disabled={enviando || !email.trim()} className={`${BOTON_PRIMARIO} w-full`}>
              {enviando ? textosCuenta.acceso.enviando : t.boton}
            </button>
          </form>
        )}
        <Link to="/ingresar" className="mt-5 inline-block text-sm font-bold text-magenta underline-offset-4 hover:underline">
          {t.volver}
        </Link>
      </div>
    </section>
  )
}

export default Recuperar
