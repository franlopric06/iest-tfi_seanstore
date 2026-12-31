import { useState } from 'react'
import Campo from '../comunes/Campo.jsx'
import { guardarNumeroSeguimiento } from '../../services/compras.js'
import { BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.detalle

// Número de seguimiento del correo, para los pedidos con envío.
const NumeroSeguimiento = ({ pedido }) => {
  const [numero, setNumero] = useState(pedido.numero_seguimiento ?? '')
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const guardar = async (evento) => {
    evento.preventDefault()
    setGuardando(true)
    setAviso(null)
    try {
      await guardarNumeroSeguimiento(pedido.id, numero.trim())
      setAviso({ ok: true, texto: t.seguimientoGuardado })
    } catch (error) {
      setAviso({ ok: false, texto: error.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} className="grid gap-3 rounded-marca border-l-4 border-violeta bg-violeta/5 p-5">
      <Campo id="numero-seguimiento" etiqueta={t.seguimiento} ayuda={t.seguimientoAyuda} maxLength={60} value={numero} onChange={(evento) => setNumero(evento.target.value)} />
      <button type="submit" disabled={guardando} className={`${BOTON_SECUNDARIO} justify-self-start`}>{t.guardarSeguimiento}</button>
      <p role="status" className={`text-sm font-bold ${aviso?.ok ? 'text-exito' : 'text-error'}`}>{aviso?.texto}</p>
    </form>
  )
}

export default NumeroSeguimiento
