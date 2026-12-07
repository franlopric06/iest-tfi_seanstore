import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import Estrellas from '../resenas/Estrellas.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { cambiarEstadoResena, obtenerResenasAdmin } from '../../services/compras.js'
import { formatearFecha } from '../../utils/fechas.js'
import { BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.resenas

// Pestaña Reseñas: todas las opiniones, con la opción de ocultar o volver a
// publicar. El texto y las estrellas no se editan.
const GestionResenas = () => {
  const { cargando, datos, error, reintentar } = useObtenerDatos(obtenerResenasAdmin)
  const [cambios, setCambios] = useState({})
  const [ocupada, setOcupada] = useState(null)
  const [aviso, setAviso] = useState(null)

  if (cargando) return <Cargando etiqueta={t.cargando} cantidad={3} />
  if (error) return <MensajeError alReintentar={reintentar} />

  const cambiar = async (resena, estado) => {
    setOcupada(resena.id)
    setAviso(null)
    try {
      await cambiarEstadoResena(resena.id, estado)
      setCambios((antes) => ({ ...antes, [resena.id]: estado }))
    } catch (errorCambio) {
      setAviso(errorCambio.message)
    } finally {
      setOcupada(null)
    }
  }

  return (
    <div className="grid gap-4 pt-4">
      <div>
        <h2 className="text-lg">{t.titulo}</h2>
        <p className="text-sm text-grafito">{t.bajada}</p>
      </div>
      {aviso && <p role="alert" className="text-sm font-bold text-error">{aviso}</p>}
      {datos.length === 0 ? (
        <p className="py-6 text-grafito">{t.vacio}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {datos.map((resena) => {
            const estado = cambios[resena.id] ?? resena.estado
            return (
              <li key={resena.id} className={`grid gap-2 rounded-marca border p-4 ${estado === 'oculta' ? 'border-gris-claro bg-gris-claro/40' : 'border-gris-claro bg-white'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Estrellas valor={resena.estrellas} />
                  <span className={`rounded-marca px-2 py-0.5 text-xs font-extrabold ${estado === 'oculta' ? 'bg-grafito text-white' : 'bg-exito text-white'}`}>
                    {t[estado]}
                  </span>
                </div>
                <p className="text-sm">{resena.comentario || <span className="text-grafito">{t.sinComentario}</span>}</p>
                <p className="text-xs text-grafito">
                  {t.producto}: <strong>{resena.producto}</strong> · {t.cliente}: {resena.nombre_mostrado} ({resena.email}) · {formatearFecha(resena.creado_en)}
                </p>
                <button
                  type="button"
                  disabled={ocupada === resena.id}
                  onClick={() => cambiar(resena, estado === 'oculta' ? 'publicada' : 'oculta')}
                  className={`${BOTON_SECUNDARIO} justify-self-start`}
                >
                  {estado === 'oculta' ? t.publicar : t.ocultar}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default GestionResenas
