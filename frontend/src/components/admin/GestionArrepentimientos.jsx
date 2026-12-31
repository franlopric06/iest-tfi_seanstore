import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { cambiarEstadoArrepentimiento, obtenerArrepentimientosAdmin } from '../../services/compras.js'
import { BOTON_ACCION_PRINCIPAL, BOTON_ACCION_SECUNDARIO } from '../../utils/clasesBotones.js'
import textosCompra from '../../data/textosCompra.js'


// Color de cada trámite según su estado: amarillo si falta resolverlo, verde
// si se aceptó y rojo si se rechazó.
const COLOR_ESTADO = {
  pendiente: { raya: 'border-amarillo', etiqueta: 'bg-amarillo text-violeta' },
  aceptado: { raya: 'border-exito', etiqueta: 'bg-exito text-white' },
  rechazado: { raya: 'border-error', etiqueta: 'bg-error text-white' },
}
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
      <ul className="grid divide-y divide-gris-claro border-y border-gris-claro">
        {datos.map((tramite) => {
          const estado = cambios[tramite.id] ?? tramite.estado
          return (
            <li key={tramite.id} className={`grid gap-2 border-l-4 py-4 pl-3 ${COLOR_ESTADO[estado]?.raya ?? 'border-gris-claro'}`}>
              <p className="flex flex-wrap gap-x-4 gap-y-1">
                <span className="font-titulos">{tramite.codigo}</span>
                <span>{t.pedido}: {tramite.pedido_codigo}</span>
                <span>{new Date(tramite.creado_en).toLocaleDateString('es-AR')}</span>
                <span className={`rounded-etiqueta px-2.5 py-0.5 text-xs font-extrabold ${COLOR_ESTADO[estado]?.etiqueta ?? 'bg-gris-claro text-violeta'}`}>{t.estados[estado]}</span>
              </p>
              <p>{t.cliente}: {tramite.nombre} · <a href={`mailto:${tramite.email}`} className="text-magenta underline">{tramite.email}</a></p>
              <p className="text-sm text-grafito">{t.motivo}: {tramite.motivo || t.sinMotivo}</p>
              {estado === 'pendiente' && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => cambiar(tramite.id, 'aceptado')} className={`${BOTON_ACCION_PRINCIPAL} bg-exito hover:bg-violeta`}>{t.aceptar}</button>
                  <button type="button" onClick={() => cambiar(tramite.id, 'rechazado')} className={`${BOTON_ACCION_SECUNDARIO} border-error text-error`}>{t.rechazar}</button>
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
