import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { guardarZonasAdmin, obtenerZonasAdmin } from '../../services/compras.js'
import { BOTON_PRIMARIO, CAMPO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.envios

const aTexto = (zonas) => Object.fromEntries(zonas.map((zona) => [zona.clave, zona.costo == null ? '' : String(zona.costo)]))

const Tabla = ({ zonas }) => {
  const [costos, setCostos] = useState(() => aTexto(zonas))
  const [estado, setEstado] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const guardar = async (evento) => {
    evento.preventDefault()
    const lista = zonas.map((zona) => {
      const texto = costos[zona.clave].trim()
      return { clave: zona.clave, costo: texto === '' ? null : Number(texto) }
    })
    if (lista.some((zona) => zona.costo !== null && (!Number.isFinite(zona.costo) || zona.costo < 0))) {
      setEstado({ error: true, texto: t.invalido })
      return
    }
    setGuardando(true)
    setEstado(null)
    try {
      setCostos(aTexto(await guardarZonasAdmin(lista)))
      setEstado({ error: false, texto: t.guardado })
    } catch (error) {
      setEstado({ error: true, texto: error.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {zonas.map((zona) => (
          <div key={zona.clave} className={`flex items-center justify-between gap-3 rounded-marca border p-2 ${zona.clave === 'tinogasta' ? 'border-magenta' : 'border-gris-claro'}`}>
            <label htmlFor={`zona-${zona.clave}`} className="text-sm font-bold">{zona.nombre}</label>
            <div className="flex items-center gap-1">
              <span aria-hidden="true" className="text-grafito">$</span>
              <input
                id={`zona-${zona.clave}`}
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder={t.vacioCoordina}
                value={costos[zona.clave]}
                onChange={(evento) => setCostos({ ...costos, [zona.clave]: evento.target.value })}
                className={`${CAMPO} w-32`}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={guardando} className={BOTON_PRIMARIO}>{guardando ? t.guardando : t.guardar}</button>
        {estado && <p role={estado.error ? 'alert' : 'status'} className={`text-sm font-bold ${estado.error ? 'text-error' : 'text-exito'}`}>{estado.texto}</p>}
      </div>
    </form>
  )
}

// Pestaña Envíos: costo por zona que se cobra en el checkout.
const GestionEnvios = () => {
  const { cargando, datos, error, reintentar } = useObtenerDatos(obtenerZonasAdmin)
  return (
    <div className="grid gap-4 pt-4">
      <div>
        <h2 className="text-lg">{t.titulo}</h2>
        <p className="text-sm text-grafito">{t.bajada}</p>
        <p className="mt-1 text-sm text-grafito">{t.tinogasta}</p>
      </div>
      {cargando ? <Cargando etiqueta={t.cargando} cantidad={2} /> : error ? <MensajeError alReintentar={reintentar} /> : <Tabla zonas={datos} />}
      <p className="text-xs text-grafito">{t.correo}</p>
    </div>
  )
}

export default GestionEnvios
