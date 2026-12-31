import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import { CLASE_CAMPO } from './CampoFormulario.jsx'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import { crearCategoria } from '../../services/api.js'
import textos from '../../data/textos.js'

const etiquetas = textos.panel.formulario

// Debajo de la lista de categorías: «+ Nueva categoría» abre un campo para
// escribirla y crearla ahí mismo. Al crearla, queda elegida para el producto.
// Enter en el campo crea la categoría (no guarda el producto).
const NuevaCategoria = ({ alCrear }) => {
  const id = useId()
  const [abierta, setAbierta] = useState(false)
  const [nombre, setNombre] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)

  const crear = async () => {
    setGuardando(true)
    setAviso(null)
    try {
      const nueva = await crearCategoria(nombre)
      setAbierta(false)
      setNombre('')
      setAviso({ tipo: 'status', texto: etiquetas.categoriaCreada.replace('{nombre}', nueva.nombre) })
      alCrear(nueva)
    } catch (error) {
      setAviso({ tipo: 'alert', texto: [400, 409].includes(error?.status) ? error.message : etiquetas.errorCategoria })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="grid gap-2">
      {abierta ? (
        <div className="grid gap-2 rounded-marca border-l-4 border-magenta bg-magenta/5 p-3">
          <label htmlFor={`${id}-nombre`} className="text-sm font-bold text-grafito">{etiquetas.nombreCategoria}</label>
          <input
            id={`${id}-nombre`}
            type="text"
            maxLength={50}
            autoFocus
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key !== 'Enter') return
              evento.preventDefault()
              crear()
            }}
            className={CLASE_CAMPO}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={guardando} onClick={crear} className={BOTON_PRIMARIO}>{etiquetas.crearCategoria}</button>
            <button type="button" disabled={guardando} onClick={() => setAbierta(false)} className={BOTON_SECUNDARIO}>{etiquetas.cancelarCategoria}</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => { setAbierta(true); setAviso(null) }} className="inline-flex min-h-11 items-center gap-1.5 justify-self-start rounded-marca px-2 text-sm font-bold text-magenta hover:bg-magenta/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta">
          <Plus aria-hidden="true" size={16} />
          {etiquetas.nuevaCategoria}
        </button>
      )}
      {aviso && <p role={aviso.tipo} className={`text-sm font-bold ${aviso.tipo === 'alert' ? 'text-error' : 'text-exito'}`}>{aviso.texto}</p>}
    </div>
  )
}

export default NuevaCategoria
