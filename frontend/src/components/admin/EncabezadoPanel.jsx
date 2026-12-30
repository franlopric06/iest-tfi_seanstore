// Franja de arriba del panel: violeta de lado a lado, con el título en blanco
// y una raya magenta y amarilla abajo, como la curva del logo.
const EncabezadoPanel = ({ titulo, bajada }) => (
  <header className="bg-violeta">
    <div className="mx-auto max-w-7xl px-5 pb-6 pt-7">
      <h1 className="font-titulos text-2xl text-white md:text-3xl">{titulo}</h1>
      {bajada && <p className="mt-1 text-sm text-white/80">{bajada}</p>}
    </div>
    <div aria-hidden="true" className="h-1.5 bg-linear-to-r from-magenta via-magenta to-amarillo" />
  </header>
)

export default EncabezadoPanel
