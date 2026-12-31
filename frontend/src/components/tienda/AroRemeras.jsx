import { useCallback, useImperativeHandle, useRef, useState } from 'react'
import { animate, motion, useAnimationFrame, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react'
import textos from '../../data/textos.js'
import PiezaRemera from './PiezaRemera.jsx'

// Las 4 remeras en un aro que gira solo. Se arrastra con el dedo, al tocar una
// viene al frente y se puede pausar. Con "reducir movimiento" queda quieto.
// Avisa con alCambiarFrente qué remera quedó adelante; desde afuera se puede
// traer una al frente con ref.current.alFrente(indice).

const CANTIDAD = 4
const PASO = 360 / CANTIDAD
const VELOCIDAD = 16 // grados por segundo
const INCLINACION = -10 // se mira un poco desde arriba
const indiceAlFrente = (giro) => ((Math.round(-giro / PASO) % CANTIDAD) + CANTIDAD) % CANTIDAD

const AroRemeras = ({ quieto, alCambiarFrente, ref }) => {
  const angulo = useMotionValue(0)
  const giroAro = useTransform(angulo, (giro) => `rotateX(${INCLINACION}deg) rotateY(${giro}deg)`)
  const [girando, setGirando] = useState(true)
  const arrastre = useRef(null)
  const animacion = useRef(null)
  const frente = useRef(0)
  const t = textos.hero.aro

  const avisar = useCallback(
    (indice) => {
      if (indice === frente.current) return
      frente.current = indice
      alCambiarFrente?.(indice)
    },
    [alCambiarFrente]
  )

  useAnimationFrame((_, delta) => {
    if (quieto || !girando || arrastre.current || animacion.current) return
    angulo.set(angulo.get() - (VELOCIDAD * Math.min(delta, 50)) / 1000)
  })

  useMotionValueEvent(angulo, 'change', (giro) => {
    if (!animacion.current) avisar(indiceAlFrente(giro))
  })

  const moverA = useCallback(
    (destino, duracion) => {
      animacion.current?.stop()
      animacion.current = animate(angulo, destino, {
        duration: quieto ? 0 : duracion,
        ease: 'easeOut',
        onComplete: () => {
          animacion.current = null
        },
      })
    },
    [angulo, quieto]
  )

  const alFrente = useCallback(
    (indice) => {
      const giro = angulo.get()
      const diferencia = ((((-indice * PASO - giro) % 360) + 540) % 360) - 180
      setGirando(false)
      avisar(indice)
      moverA(giro + diferencia, 0.7)
    },
    [angulo, avisar, moverA]
  )

  useImperativeHandle(ref, () => ({ alFrente }), [alFrente])

  const alApretar = (evento) => {
    animacion.current?.stop()
    animacion.current = null
    const pieza = evento.currentTarget.querySelector('[data-pieza]')
    arrastre.current = { inicio: evento.clientX, ultimo: evento.clientX, tiempo: evento.timeStamp, movio: 0, vel: 0, ancho: pieza?.offsetWidth || 200 }
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
  }

  const alMover = (evento) => {
    const a = arrastre.current
    if (!a) return
    const grados = ((evento.clientX - a.ultimo) / a.ancho) * 45
    const segundos = Math.max(8, evento.timeStamp - a.tiempo) / 1000
    angulo.set(angulo.get() + grados)
    a.vel = a.vel * 0.5 + Math.max(-300, Math.min(300, grados / segundos)) * 0.5
    a.movio = Math.max(a.movio, Math.abs(evento.clientX - a.inicio))
    a.ultimo = evento.clientX
    a.tiempo = evento.timeStamp
  }

  const alSoltar = (evento) => {
    const a = arrastre.current
    arrastre.current = null
    if (!a) return
    if (a.movio < 8) {
      const tocada = document.elementFromPoint?.(evento.clientX, evento.clientY)?.closest('[data-pieza]')
      if (tocada) alFrente(Number(tocada.dataset.pieza))
    } else if (evento.timeStamp - a.tiempo < 90 && Math.abs(a.vel) > 20) {
      moverA(angulo.get() + a.vel * 0.35, 0.8)
    }
  }

  const alTeclear = (evento) => {
    const sentido = { ArrowLeft: -1, ArrowRight: 1 }[evento.key]
    if (!sentido) return
    evento.preventDefault()
    alFrente((frente.current + sentido + CANTIDAD) % CANTIDAD)
  }

  return (
    <div className="flex w-full flex-col items-center gap-2 [--remera:min(52vw,13rem)] md:row-span-2 md:pt-10 md:[--remera:15rem]">
      <div
        role="img"
        aria-label={t.descripcion}
        tabIndex={0}
        onKeyDown={alTeclear}
        onPointerDown={alApretar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={() => (arrastre.current = null)}
        className="relative h-[calc(var(--remera)*1.62)] w-full cursor-grab touch-pan-y select-none rounded-marca perspective-[calc(var(--remera)*5)] focus-visible:outline-3 focus-visible:outline-amarillo active:cursor-grabbing"
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[44%] aspect-square w-[calc(var(--remera)*1.9)] -translate-1/2 rounded-full bg-radial from-white/15 to-transparent to-70%"
        />
        <motion.div aria-hidden="true" className="absolute left-1/2 top-[40%] transform-3d" style={{ transform: giroAro }}>
          {Array.from({ length: CANTIDAD }, (_, indice) => (
            <PiezaRemera key={indice} indice={indice} paso={PASO} angulo={angulo} />
          ))}
        </motion.div>
      </div>
      {!quieto && (
        <button
          type="button"
          onClick={() => setGirando((actual) => !actual)}
          className="min-h-11 rounded-marca border border-white/50 px-5 font-bold text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-magenta"
        >
          {girando ? t.pausar : t.girar}
        </button>
      )}
    </div>
  )
}

export default AroRemeras
