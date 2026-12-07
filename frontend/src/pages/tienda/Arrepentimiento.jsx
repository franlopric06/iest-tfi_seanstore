import { useState } from 'react'
import Campo from '../../components/comunes/Campo.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import { pedirArrepentimiento } from '../../services/compras.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.arrepentimiento

// /arrepentimiento (RF33): formulario del Botón de arrepentimiento.
const Arrepentimiento = () => {
  const [datos, setDatos] = useState({ pedido_codigo: '', nombre: '', email: '', motivo: '' })
  const [codigo, setCodigo] = useState(null)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const cambiar = (campo) => (evento) => setDatos({ ...datos, [campo]: evento.target.value })

  const enviar = async (evento) => {
    evento.preventDefault()
    setEnviando(true)
    setError(null)
    try {
      const respuesta = await pedirArrepentimiento(datos)
      setCodigo(respuesta.codigo)
    } catch (errorEnvio) {
      setError(errorEnvio.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} />
      <h1 className="mb-3 text-2xl md:text-3xl">{t.titulo}</h1>
      <p className="mb-2">{t.bajada}</p>
      <p className="mb-5 text-sm text-grafito">{t.aclaracion}</p>
      {codigo ? (
        <p role="status" className="rounded-marca bg-white p-5 font-bold shadow-tarjeta">
          {t.listo.replace('{codigo}', codigo)}
        </p>
      ) : (
        <form onSubmit={enviar} className="grid gap-4 rounded-marca bg-white p-5 shadow-tarjeta">
          <Campo id="arr-codigo" etiqueta={t.codigo} required maxLength={10} value={datos.pedido_codigo} onChange={cambiar('pedido_codigo')} />
          <Campo id="arr-nombre" etiqueta={t.nombre} required maxLength={100} autoComplete="name" value={datos.nombre} onChange={cambiar('nombre')} />
          <Campo id="arr-email" etiqueta={t.email} type="email" required maxLength={120} autoComplete="email" value={datos.email} onChange={cambiar('email')} />
          <Campo id="arr-motivo" etiqueta={t.motivo} multilinea maxLength={1000} value={datos.motivo} onChange={cambiar('motivo')} />
          <button type="submit" disabled={enviando} className={`${BOTON_PRIMARIO} justify-self-start`}>
            {enviando ? t.enviando : t.enviar}
          </button>
          {error && (
            <p role="alert" className="text-sm font-bold text-error">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  )
}

export default Arrepentimiento
