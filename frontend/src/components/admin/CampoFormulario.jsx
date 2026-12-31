// Campo del panel con etiqueta y aviso propio; el aviso queda unido al campo
// con aria-describedby (se arma en quien lo usa con el id + "-aviso").
export const CLASE_CAMPO =
  'min-h-11 w-full rounded-marca border border-gris-claro bg-white px-3 text-violeta transition-colors hover:border-magenta/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta aria-[invalid=true]:border-error'

const CampoFormulario = ({ id, etiqueta, aviso, children }) => (
  <div className="flex flex-col gap-1 text-sm text-grafito">
    <label htmlFor={id} className="font-bold">{etiqueta}</label>
    {children}
    {aviso && <p id={`${id}-aviso`} role="alert" className="text-sm font-bold text-error">{aviso}</p>}
  </div>
)

export default CampoFormulario
