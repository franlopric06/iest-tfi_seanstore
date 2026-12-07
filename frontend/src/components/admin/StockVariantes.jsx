import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { guardarVariantes, obtenerVariantes } from '../../services/api.js'
import textosCompra from '../../data/textosCompra.js'
import { claveCelda, grillaDesdeVariantes, totalGrilla, variantesDesdeGrilla } from '../../utils/stockVariantes.js'

const t = textosCompra.panel.stock

const CLASE_CELDA =
  'min-h-11 w-20 rounded-marca border border-gris-claro bg-white px-2 text-center text-grafito focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta'

// Grilla con el stock de cada color (filas) y talle (columnas). Se guarda
// aparte del formulario del producto, con su propio botón.
const Grilla = ({ producto, inicial, alGuardar }) => {
  const [grilla, setGrilla] = useState(() => grillaDesdeVariantes(inicial))
  const [estado, setEstado] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const talles = inicial.talles.length > 0 ? inicial.talles : [null]

  const cambiar = (clave, valor) => {
    setGrilla((anterior) => ({ ...anterior, [clave]: valor }))
    setEstado(null)
  }

  const guardar = async () => {
    const variantes = variantesDesdeGrilla(grilla)
    if (!variantes) {
      setEstado({ error: true, texto: t.invalido })
      return
    }
    setGuardando(true)
    try {
      const respuesta = await guardarVariantes(producto.id, variantes)
      setGrilla(grillaDesdeVariantes(respuesta))
      setEstado({ error: false, texto: t.guardado })
      alGuardar?.(respuesta.stock)
    } catch (error) {
      setEstado({ error: true, texto: error?.status === 400 ? error.message : t.errorGuardar })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-2 text-sm text-grafito">
          <thead>
            <tr>
              <th scope="col" className="text-left font-bold">{t.color}</th>
              {talles.map((talle) => (
                <th key={talle ?? 'unico'} scope="col" className="font-bold">{talle ?? t.unico}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inicial.colores.map((color) => (
              <tr key={color}>
                <th scope="row" className="pr-2 text-left font-bold text-violeta">{color}</th>
                {talles.map((talle) => {
                  const clave = claveCelda(color, talle)
                  return (
                    <td key={clave}>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        placeholder="0"
                        aria-label={t.celda.replace('{color}', color).replace('{talle}', talle ? `, talle ${talle}` : '')}
                        value={grilla[clave] ?? ''}
                        onChange={(evento) => cambiar(clave, evento.target.value)}
                        className={CLASE_CELDA}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm font-bold text-violeta">{t.total.replace('{total}', totalGrilla(grilla))}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={guardar}
          disabled={guardando}
          className="min-h-11 rounded-marca bg-violeta px-6 font-bold text-white transition-colors hover:bg-magenta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {guardando ? t.guardando : t.guardar}
        </button>
        {estado && (
          <p role={estado.error ? 'alert' : 'status'} className={`text-sm font-bold ${estado.error ? 'text-error' : 'text-exito'}`}>
            {estado.texto}
          </p>
        )}
      </div>
    </div>
  )
}

const StockVariantes = ({ producto, alGuardar }) => {
  const { cargando, datos, error, reintentar } = useObtenerDatos(() => obtenerVariantes(producto.id), [producto.id])

  const contenido = () => {
    if (cargando) return <Cargando etiqueta={t.cargando} cantidad={1} />
    if (error) return <MensajeError alReintentar={reintentar} />
    if (datos.colores.length === 0) return <p className="text-sm text-grafito">{t.sinColores}</p>
    // key: si cambian los colores o talles del producto, la grilla arranca de nuevo.
    return (
      <Grilla
        key={`${datos.colores.join(',')}|${datos.talles.join(',')}`}
        producto={producto}
        inicial={datos}
        alGuardar={alGuardar}
      />
    )
  }

  return (
    <section aria-labelledby="stock-variantes-titulo" className="flex flex-col gap-3 rounded-marca border border-gris-claro bg-white p-4">
      <h3 id="stock-variantes-titulo" className="font-titulos text-violeta">{t.titulo}</h3>
      <p className="text-sm text-grafito">{t.ayuda}</p>
      {contenido()}
    </section>
  )
}

export default StockVariantes
