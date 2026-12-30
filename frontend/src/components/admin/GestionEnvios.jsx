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
      <div className="grid divide-y divide-gris-claro border-y border-gris-claro md:grid-cols-2 md:gap-x-8 md:divide-y-0">
        {zonas.map((zona) => (
          <div key={zona.clave} className={`flex items-center justify-between gap-3 border-l-4 py-2 pl-3 md:border-b md:border-b-gris-claro ${costos[zona.clave].trim() === '' ? 'border-l-amarillo' : 'border-l-exito'}`}>
            <label htmlFor={`zona-${zona.clave}`} className="grid text-sm font-bold">
              {zona.nombre}
              <span className={`text-xs font-extrabold ${costos[zona.clave].trim() === '' ? 'text-violeta/70' : 'text-exito'}`}>
                {costos[zona.clave].trim() === '' ? t.aCoordinar : t.cobraOnline}
              </span>
            </label>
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
      <p className="text-sm text-grafito">{t.tinogasta}</p>
      {cargando ? <Cargando etiqueta={t.cargando} cantidad={2} /> : error ? <MensajeError alReintentar={reintentar} /> : <Tabla zonas={datos} />}
      <p className="text-xs text-grafito">{t.correo}</p>
    </div>
  )
}

export default GestionEnvios
