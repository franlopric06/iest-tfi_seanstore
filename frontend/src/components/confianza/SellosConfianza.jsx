import { Lock, PackageSearch, ShieldCheck } from 'lucide-react'
import textosCuenta from '../../data/textosCuenta.js'

const ICONOS = [ShieldCheck, Lock, PackageSearch]

// Tres sellos cortos para el carrito y el resumen del pedido.
const SellosConfianza = () => (
  <ul className="mt-4 grid gap-2 border-t border-gris-claro pt-4 text-xs text-grafito">
    {textosCuenta.confianza.corto.map((texto, indice) => {
      const Icono = ICONOS[indice]
      return (
        <li key={texto} className="flex items-center gap-2">
          <Icono aria-hidden="true" size={16} className="text-exito" />
          {texto}
        </li>
      )
    })}
  </ul>
)

export default SellosConfianza
