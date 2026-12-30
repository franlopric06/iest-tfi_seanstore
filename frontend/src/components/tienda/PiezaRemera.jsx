import { useTransform } from 'motion/react'
import RemeraSvg from './RemeraSvg.jsx'

// Una remera del aro: se ubica en su ángulo, a una distancia del centro, y
// lleva su sombra en el piso. Cuanto más atrás queda, más se oscurece.
// --remera es el ancho de cada remera (lo pone AroRemeras).

const RADIO = 'calc(var(--remera) * 0.66)'
const OSCURIDAD_MAXIMA = 0.42

const PiezaRemera = ({ indice, paso, angulo }) => {
  const lugar = indice * paso
  const oscuridad = useTransform(angulo, (giro) => {
    const frente = Math.cos(((giro + lugar) * Math.PI) / 180)
    return (OSCURIDAD_MAXIMA * (1 - frente)) / 2
  })

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute left-[calc(var(--remera)*-0.475)] top-[calc(var(--remera)*-0.21)] h-[calc(var(--remera)*0.42)] w-[calc(var(--remera)*0.95)] rounded-full bg-radial from-black/55 via-black/25 to-transparent to-70%"
        style={{
          transform: `rotateY(${lugar}deg) translateZ(${RADIO}) translateY(calc(var(--remera) * 0.5)) rotateX(90deg)`,
        }}
      />
      <div
        data-pieza={indice}
        className="absolute left-[calc(var(--remera)/-2)] top-[calc(var(--remera)*-0.455)] h-[calc(var(--remera)*0.91)] w-(--remera) transform-3d"
        style={{ transform: `rotateY(${lugar}deg) translateZ(${RADIO})` }}
      >
        <div className="absolute inset-0 backface-hidden">
          <RemeraSvg diseno={indice} oscuridad={oscuridad} />
        </div>
        <div className="absolute inset-0 rotate-y-180 backface-hidden">
          <RemeraSvg diseno={indice} espalda oscuridad={oscuridad} />
        </div>
      </div>
    </>
  )
}

export default PiezaRemera
