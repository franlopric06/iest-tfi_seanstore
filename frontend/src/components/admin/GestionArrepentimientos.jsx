import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { cambiarEstadoArrepentimiento, obtenerArrepentimientosAdmin } from '../../services/compras.js'
import { BOTON_ACCION_PRINCIPAL, BOTON_ACCION_SECUNDARIO } from '../../utils/clasesBotones.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.panel.arrepentimientos

// Pestaña Arrepentimientos del panel (RF33, RF37): los pendientes primero.
const GestionArrepentimientos = () => {
  const { cargando, datos, error, reintentar } = useObtenerDatos(obtenerArrepentimientosAdmin)
  const [cambios, setCambios] = useState({})
  const [errorGuardar, setErrorGuardar] = useState(null)

  const cambiar = async (id, estado) => {
    setErrorGuardar(null)
    try {
      const actualizado = await cambiarEstadoArrepentimiento(id, estado)
      setCambios((anteriores) => ({ ...anteriores, [id]: actualizado.estado }))
    } catch (errorCambio) {
      setErrorGuardar(errorCambio.message)
    }
  }

  if (cargando) return <Cargando etiqueta={t.cargando} cantidad={2} />
  if (error) return <MensajeError alReintentar={reintentar} />
  if (datos.length === 0) return <p className="py-6 text-grafito">{t.vacio}</p>

  return (
    <div className="grid gap-3 pt-4">
      {errorGuardar && <p role="alert" className="font-bold text-error">{errorGuardar}</p>}
      <ul className="grid gap-3">
        {datos.map((tramite) => {
          const estado = cambios[tramite.id] ?? tramite.estado
          return (
            <li key={tramite.id} className="grid gap-2 rounded-marca border border-gris-claro p-4">
              <p className="flex flex-wrap gap-x-4 gap-y-1">
                <span className="font-titulos">{tramite.codigo}</span>
                <span>{t.pedido}: {tramite.pedido_codigo}</span>
                <span>{new Date(tramite.creado_en).toLocaleDateString('es-AR')}</span>
                <span className="font-bold">{t.estados[estado]}</span>
              </p>
              <p>{t.cliente}: {tramite.nombre} · <a href={`mailto:${tramite.email}`} className="text-magenta underline">{tramite.email}</a></p>
              <p className="text-sm text-grafito">{t.motivo}: {tramite.motivo || t.sinMotivo}</p>
              {estado === 'pendiente' && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => cambiar(tramite.id, 'aceptado')} className={BOTON_ACCION_PRINCIPAL}>{t.aceptar}</button>
                  <button type="button" onClick={() => cambiar(tramite.id, 'rechazado')} className={BOTON_ACCION_SECUNDARIO}>{t.rechazar}</button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default GestionArrepentimientos
