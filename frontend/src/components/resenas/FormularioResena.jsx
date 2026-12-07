import { useState } from 'react'
import { Star } from 'lucide-react'
import Campo from '../comunes/Campo.jsx'
import { publicarResena } from '../../services/cuentas.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.resenas

// Formulario para opinar: estrellas (botones de radio) y comentario opcional.
const FormularioResena = ({ slug, alPublicar }) => {
  const [estrellas, setEstrellas] = useState(0)
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (evento) => {
    evento.preventDefault()
    if (estrellas < 1) {
      setError(t.faltanEstrellas)
      return
    }
    setEnviando(true)
    setError(null)
    try {
      const nueva = await publicarResena(slug, { estrellas, comentario: comentario.trim() })
      alPublicar(nueva)
    } catch (errorPedido) {
      setError(errorPedido.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="grid gap-4 rounded-marca border border-gris-claro bg-white p-4">
      <h3 className="text-base">{t.tuOpinion}</h3>
      <fieldset>
        <legend className="mb-2 text-sm font-bold">{t.elegiEstrellas}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((numero) => (
            <label key={numero} className="cursor-pointer">
              <input
                type="radio"
                name="estrellas"
                value={numero}
                checked={estrellas === numero}
                onChange={() => setEstrellas(numero)}
                className="peer sr-only"
              />
              <span className="sr-only">{t.estrella.replace('{n}', numero)}</span>
              <Star
                aria-hidden="true"
                size={32}
                strokeWidth={1.5}
                fill="currentColor"
                className={`rounded-marca p-0.5 peer-focus-visible:ring-2 peer-focus-visible:ring-magenta ${
                  numero <= estrellas ? 'text-amarillo' : 'text-gris-claro'
                }`}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <Campo id="resena-comentario" etiqueta={t.comentario} multilinea maxLength={500} value={comentario} onChange={(evento) => setComentario(evento.target.value)} />
      {error && <p role="alert" className="text-sm font-bold text-error">{error}</p>}
      <button type="submit" disabled={enviando} className={`${BOTON_PRIMARIO} justify-self-start`}>
        {enviando ? t.publicando : t.publicar}
      </button>
    </form>
  )
}

export default FormularioResena
