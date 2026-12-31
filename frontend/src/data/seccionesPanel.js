import { Camera, Package, ShoppingBag, Star, Tag, TrendingUp, Truck, Undo2, Users } from 'lucide-react'

// Ícono y color de cada sección del panel. Las clases van escritas completas
// para que Tailwind las encuentre (no se arman pegando pedazos de texto).
// - activa: la pestaña elegida, pintada entera de su color.
// - icono: el círculo del ícono en la pestaña sin elegir y en el título.
// - linea: la raya debajo del título de la sección.
// Sobre el amarillo el texto va violeta: el blanco no tiene contraste.
const COLORES = {
  magenta: { activa: 'bg-magenta text-white', icono: 'bg-magenta/15 text-magenta', linea: 'bg-magenta' },
  violeta: { activa: 'bg-violeta text-white', icono: 'bg-violeta/10 text-violeta', linea: 'bg-violeta' },
  amarillo: { activa: 'bg-amarillo text-violeta', icono: 'bg-amarillo/25 text-violeta', linea: 'bg-amarillo' },
  exito: { activa: 'bg-exito text-white', icono: 'bg-exito/15 text-exito', linea: 'bg-exito' },
  grafito: { activa: 'bg-grafito text-white', icono: 'bg-grafito/15 text-grafito', linea: 'bg-grafito' },
  error: { activa: 'bg-error text-white', icono: 'bg-error/10 text-error', linea: 'bg-error' },
}

export const SECCIONES_PANEL = {
  pedidos: { Icono: ShoppingBag, ...COLORES.magenta },
  balance: { Icono: TrendingUp, ...COLORES.exito },
  productos: { Icono: Package, ...COLORES.violeta },
  ofertas: { Icono: Tag, ...COLORES.error },
  clientes: { Icono: Users, ...COLORES.grafito },
  resenas: { Icono: Star, ...COLORES.amarillo },
  envios: { Icono: Truck, ...COLORES.magenta },
  taller: { Icono: Camera, ...COLORES.violeta },
  arrepentimientos: { Icono: Undo2, ...COLORES.error },
}
