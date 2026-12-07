import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { CAMPO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.acceso

// Campo de contraseña con el "ojito" para ver lo que se escribió.
const CampoContrasena = ({ id, etiqueta, ayuda, error, ...propiedades }) => {
  const [visible, setVisible] = useState(false)
  const idAyuda = ayuda ? `${id}-ayuda` : undefined
  const idError = error ? `${id}-error` : undefined

  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-bold">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={[idAyuda, idError].filter(Boolean).join(' ') || undefined}
          className={`${CAMPO} pr-12`}
          {...propiedades}
        />
        <button
          type="button"
          onClick={() => setVisible((antes) => !antes)}
          aria-label={visible ? t.ocultar : t.mostrar}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-marca text-grafito hover:text-violeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
        >
          {visible ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
        </button>
      </div>
      {ayuda && <p id={idAyuda} className="text-sm text-grafito">{ayuda}</p>}
      {error && <p id={idError} className="text-sm font-bold text-error">{error}</p>}
    </div>
  )
}

export default CampoContrasena
