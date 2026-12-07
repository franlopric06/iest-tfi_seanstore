import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Campo from '../../components/comunes/Campo.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import DetalleSeguimiento from '../../components/compra/DetalleSeguimiento.jsx'
import { seguirPedido } from '../../services/compras.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.seguimiento

// /seguimiento (RF18): código + email y la línea de tiempo del pedido.
// Si llega desde el email con los dos datos en la dirección, se completan solos.
const Seguimiento = () => {
  const [parametros] = useSearchParams()
  const [codigo, setCodigo] = useState(parametros.get('codigo') ?? '')
  const [email, setEmail] = useState(parametros.get('email') ?? '')
  const [pedido, setPedido] = useState(null)
  const [error, setError] = useState(null)
  const [buscando, setBuscando] = useState(false)

  const buscar = async (evento) => {
    evento.preventDefault()
    setBuscando(true)
    setError(null)
    try {
      setPedido(await seguirPedido(codigo.trim(), email.trim()))
    } catch (errorBusqueda) {
      setPedido(null)
      setError(errorBusqueda.message)
    } finally {
      setBuscando(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} />
      <h1 className="mb-2 text-2xl md:text-3xl">{t.titulo}</h1>
      <p className="mb-5 text-grafito">{t.bajada}</p>
      <form onSubmit={buscar} className="mb-6 grid gap-4 rounded-marca bg-white p-5 shadow-tarjeta">
        <Campo id="seguimiento-codigo" etiqueta={t.codigo} ayuda={t.codigoAyuda} required maxLength={10} value={codigo} onChange={(e) => setCodigo(e.target.value)} />
        <Campo id="seguimiento-email" etiqueta={t.email} type="email" required maxLength={120} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" disabled={buscando} className={`${BOTON_PRIMARIO} justify-self-start`}>
          {buscando ? t.buscando : t.buscar}
        </button>
        {error && (
          <p role="alert" className="text-sm font-bold text-error">
            {error}
          </p>
        )}
      </form>
      {pedido && <DetalleSeguimiento pedido={pedido} />}
    </section>
  )
}

export default Seguimiento
