// Clases de los botones y campos de la tienda (06-DISENO-UI.md, "Botones" y
// "Formularios"), para no repetirlas en cada componente de la compra.
const FOCO = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2'

const BASE = `inline-flex min-h-11 items-center justify-center gap-2 rounded-marca px-5 text-sm font-titulos transition-colors ${FOCO} disabled:cursor-not-allowed disabled:bg-gris-claro disabled:text-grafito disabled:border-gris-claro`

export const BOTON_PRIMARIO = `${BASE} bg-magenta text-white hover:bg-violeta`

export const BOTON_SECUNDARIO = `${BASE} border-2 border-violeta bg-transparent text-violeta hover:bg-violeta hover:text-white`

// Para acciones que no tienen vuelta atrás, como cancelar un pedido.
export const BOTON_PELIGRO = `${BASE} border-2 border-error bg-transparent text-error hover:bg-error hover:text-white`

export const BOTON_PELIGRO_LLENO = `${BASE} bg-error text-white hover:bg-violeta`

export const CAMPO =
  'min-h-11 w-full rounded-marca border border-gris-claro bg-white px-3 py-2 text-violeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta aria-[invalid=true]:border-error'

// Opción grande que se elige tocándola (entrega, pago, tengo/no tengo diseño).
export const opcionGrande = (elegida) =>
  `flex w-full flex-col items-start gap-1 rounded-marca border-2 p-4 text-left transition-colors ${FOCO} disabled:cursor-not-allowed disabled:opacity-60 ${
    elegida ? 'border-magenta bg-white' : 'border-gris-claro bg-white hover:border-violeta'
  }`
