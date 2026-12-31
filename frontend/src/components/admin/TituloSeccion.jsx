import { SECCIONES_PANEL } from '../../data/seccionesPanel.js'

// Título de cada sección del panel: el ícono en un círculo de su color, el
// nombre y una raya corta del mismo color, para saber siempre dónde estás.
const TituloSeccion = ({ seccion, titulo, bajada = null, children = null }) => {
  const { Icono, icono, linea } = SECCIONES_PANEL[seccion]
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-marca ${icono}`}>
          <Icono size={22} />
        </span>
        <div>
          <h2 className="font-titulos text-xl text-violeta">{titulo}</h2>
          <span aria-hidden="true" className={`mt-1 block h-1 w-10 rounded-full ${linea}`} />
          {bajada && <p className="mt-2 max-w-2xl text-sm text-grafito">{bajada}</p>}
        </div>
      </div>
      {children}
    </div>
  )
}

export default TituloSeccion
