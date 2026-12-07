import { CAMPO } from '../../utils/clasesTienda.js'

// Campo de formulario con la etiqueta arriba, una ayuda opcional y el error
// debajo, unidos con aria-describedby para los lectores de pantalla.
const Campo = ({ id, etiqueta, ayuda, error, multilinea = false, ...propiedades }) => {
  const idAyuda = ayuda ? `${id}-ayuda` : undefined
  const idError = error ? `${id}-error` : undefined
  const descripcion = [idAyuda, idError].filter(Boolean).join(' ') || undefined
  const Control = multilinea ? 'textarea' : 'input'

  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-bold">
        {etiqueta}
      </label>
      <Control
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={descripcion}
        className={`${CAMPO} ${multilinea ? 'min-h-24' : ''}`}
        {...propiedades}
      />
      {ayuda && (
        <p id={idAyuda} className="text-sm text-grafito">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={idError} className="text-sm font-bold text-error">
          {error}
        </p>
      )}
    </div>
  )
}

export default Campo
