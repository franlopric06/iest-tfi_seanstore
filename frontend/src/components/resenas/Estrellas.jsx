import { Star } from 'lucide-react'
import textosCuenta from '../../data/textosCuenta.js'

// Estrellas de 0 a 5 (con media estrella redondeada para arriba desde .5).
// Para los lectores de pantalla se lee "4,5 de 5 estrellas".
const Estrellas = ({ valor, tamano = 16 }) => {
  const redondeado = Math.round(Number(valor) * 2) / 2
  const texto = textosCuenta.resenas.estrellas.replace('{n}', String(redondeado).replace('.', ','))
  return (
    <span role="img" aria-label={texto} className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((numero) => {
        const llena = redondeado >= numero
        const media = !llena && redondeado >= numero - 0.5
        return (
          <span key={numero} className="relative inline-block" style={{ width: tamano, height: tamano }}>
            <Star aria-hidden="true" size={tamano} className="absolute inset-0 text-gris-claro" fill="currentColor" strokeWidth={0} />
            {(llena || media) && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: llena ? '100%' : '50%' }}>
                <Star aria-hidden="true" size={tamano} className="text-amarillo" fill="currentColor" strokeWidth={0} />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}

export default Estrellas
