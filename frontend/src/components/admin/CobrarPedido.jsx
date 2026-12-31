import { useState } from 'react'
import { Copy, Mail, MessageCircle } from 'lucide-react'
import { obtenerEnlacePago, registrarPagoManual } from '../../services/compras.js'
import VentanaConfirmar from '../comunes/VentanaConfirmar.jsx'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, CAMPO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.detalle
const MEDIOS = textosPanelTienda.medios

// Para un pedido que espera el pago: el enlace para que pague en la página
// (copiar, WhatsApp o email) o registrar que ya pagó por otro medio. Si paga
// al retirar, solo registrar el pago. Se confirma en una ventana propia.
const CobrarPedido = ({ pedido, alRegistrar }) => {
  const [enlace, setEnlace] = useState(null)
  const [medio, setMedio] = useState(pedido.metodo_pago === 'en_local' ? 'efectivo' : 'transferencia')
  const [aviso, setAviso] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const enLocal = pedido.metodo_pago === 'en_local'
  const telefono = String(pedido.telefono).replace(/\D/g, '')

  const accion = async (trabajo) => {
    setOcupado(true)
    setAviso(null)
    try {
      await trabajo()
    } catch (error) {
      setAviso({ ok: false, texto: error.message })
    } finally {
      setOcupado(false)
    }
  }

  const pedirEnlace = (porEmail = false) =>
    accion(async () => {
      const resultado = await obtenerEnlacePago(pedido.id, porEmail)
      setEnlace(resultado.enlace)
      if (porEmail) setAviso({ ok: resultado.email_enviado, texto: resultado.email_enviado ? t.emailEnviado : t.emailNoEnviado })
    })

  const copiar = () =>
    accion(async () => {
      await navigator.clipboard.writeText(enlace)
      setAviso({ ok: true, texto: t.copiado })
    })

  // Si falla, el error se ve en la ventana (que queda abierta).
  const registrar = async () => {
    await registrarPagoManual(pedido.id, medio)
    setConfirmando(false)
    setAviso({ ok: true, texto: t.registrado })
    alRegistrar()
  }

  const mensaje = enlace
    ? t.mensajeWhatsApp
        .replace('{nombre}', pedido.nombre_cliente.split(' ')[0])
        .replace('{codigo}', pedido.codigo)
        .replace('{enlace}', enlace)
    : ''

  return (
    <section aria-labelledby="titulo-cobrar" className="grid gap-4 rounded-marca border-l-4 border-amarillo bg-amarillo/10 p-5">
      <div>
        <h2 id="titulo-cobrar" className="text-lg">{t.cobrar}</h2>
        <p className="text-sm text-grafito">{enLocal ? t.cobrarLocalAyuda : t.cobrarAyuda}</p>
      </div>
      {pedido.metodo_pago === 'mercadopago' && (
        <div className="grid gap-2">
          <p className="font-bold">{t.enlace}</p>
          {enlace ? (
            <>
              <input readOnly value={enlace} aria-label={t.enlace} onFocus={(evento) => evento.target.select()} className={`${CAMPO} text-sm`} />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={copiar} disabled={ocupado} className={BOTON_SECUNDARIO}>
                  <Copy aria-hidden="true" size={16} />{t.copiar}
                </button>
                <a href={`https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer" className={BOTON_SECUNDARIO}>
                  <MessageCircle aria-hidden="true" size={16} />{t.porWhatsApp}
                </a>
                <button type="button" onClick={() => pedirEnlace(true)} disabled={ocupado} className={BOTON_SECUNDARIO}>
                  <Mail aria-hidden="true" size={16} />{t.porEmail}
                </button>
              </div>
            </>
          ) : (
            <button type="button" onClick={() => pedirEnlace(false)} disabled={ocupado} className={`${BOTON_PRIMARIO} justify-self-start`}>
              {t.generarEnlace}
            </button>
          )}
        </div>
      )}
      <div className={`grid gap-2 ${enLocal ? '' : 'border-t border-gris-claro pt-3'}`}>
        {!enLocal && <p className="font-bold">{t.yaPago}</p>}
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid gap-1">
            <label htmlFor="medio-pago" className="text-sm">{t.medio}</label>
            <select id="medio-pago" value={medio} onChange={(evento) => setMedio(evento.target.value)} className={CAMPO}>
              {Object.entries(MEDIOS).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
          </div>
          <button type="button" onClick={() => setConfirmando(true)} disabled={ocupado} className={BOTON_PRIMARIO}>
            {t.registrar}
          </button>
        </div>
      </div>
      <p role="status" className={`text-sm font-bold ${aviso?.ok ? 'text-exito' : 'text-error'}`}>{aviso?.texto}</p>
      <VentanaConfirmar
        abierta={confirmando}
        titulo={t.tituloRegistro}
        texto={t.textoRegistro.replace('{nombre}', pedido.nombre_cliente.split(' ')[0])}
        textoConfirmar={t.confirmarRegistro}
        textoVolver={t.volverRegistro}
        alConfirmar={registrar}
        alCerrar={() => setConfirmando(false)}
      >
        <dl className="grid gap-1 rounded-marca bg-fondo p-3 text-sm">
          {[[t.resumenPedido, pedido.codigo], [t.resumenCobraste, formatearPrecio(pedido.total)], [t.resumenMedio, MEDIOS[medio]]].map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex justify-between gap-3">
              <dt className="text-grafito">{etiqueta}</dt>
              <dd className="font-bold text-violeta">{valor}</dd>
            </div>
          ))}
        </dl>
      </VentanaConfirmar>
    </section>
  )
}

export default CobrarPedido
