import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import textos from '../../data/textos.js'
import rutaProductoHero from '../../utils/rutaProductoHero.js'
import TelefonoProducto from './TelefonoProducto.jsx'

const t = textos.hero.telefonos
const PRODUCTOS = t.productos
const PASO = 360 / PRODUCTOS.length
const NORMAL = -14 // grados por segundo cuando nadie toca nada
const TOPE = 500 // velocidad extra máxima (grados por segundo)
const INCLINACION = -8 // se mira un poco desde arriba
const limitar = (valor) => Math.max(-TOPE, Math.min(TOPE, valor))

// Aro de teléfonos que gira siempre. La rueda del mouse sobre el aro, o el
// scroll que empieza tocando el aro, lo aceleran (el resto de la página no) y
// el arrastre lo mueve a mano; cuando se suelta, vuelve
// de a poco a la velocidad normal. Tocar un teléfono lleva a ese producto.
// Con "reducir movimiento" no gira solo. Los estilos se cambian directo en
// cada cuadro (sin volver a dibujar con React).
const AroTelefonos = ({ quieto }) => {
  const navegar = useNavigate()
  const escena = useRef(null)
  const aro = useRef(null)
  const telefonos = useRef([])
  const estado = useRef({ angulo: 0, extra: 0, arrastre: null, tocando: false })

  useEffect(() => {
    const e = estado.current
    let cuadro = 0
    let antes = performance.now()
    let ultimoScroll = window.scrollY

    const dibujar = () => {
      const radio = (telefonos.current[0]?.offsetWidth || 128) * 1.75
      if (aro.current) aro.current.style.transform = `rotateX(${INCLINACION}deg) rotateY(${e.angulo}deg)`
      telefonos.current.forEach((telefono, indice) => {
        if (!telefono) return
        const lugar = indice * PASO
        const frente = Math.cos(((lugar + e.angulo) * Math.PI) / 180)
        telefono.style.transform = `rotateY(${lugar}deg) translateZ(${radio}px)`
        telefono.style.filter = `brightness(${0.55 + 0.45 * Math.max(0, frente)})`
      })
    }

    const avanzar = (ahora) => {
      const segundos = Math.min(ahora - antes, 50) / 1000
      antes = ahora
      if (!e.arrastre) {
        e.angulo += ((quieto ? 0 : NORMAL) + e.extra) * segundos
        e.extra *= 0.08 ** segundos // en un segundo queda el 8 %
        if (Math.abs(e.extra) < 0.5) e.extra = 0
      }
      dibujar()
      cuadro = requestAnimationFrame(avanzar)
    }

    // Solo cuenta el scroll si el dedo empezó arriba del aro.
    const alScroll = () => {
      const diferencia = window.scrollY - ultimoScroll
      ultimoScroll = window.scrollY
      if (e.tocando && !quieto) e.extra = limitar(e.extra - diferencia * 4)
    }
    const alTocar = () => (e.tocando = true)
    const alDejarDeTocar = () => (e.tocando = false)
    const zona = escena.current

    dibujar()
    cuadro = requestAnimationFrame(avanzar)
    window.addEventListener('scroll', alScroll, { passive: true })
    window.addEventListener('resize', dibujar)
    zona?.addEventListener('touchstart', alTocar, { passive: true })
    window.addEventListener('touchend', alDejarDeTocar)
    window.addEventListener('touchcancel', alDejarDeTocar)
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', alScroll)
      window.removeEventListener('resize', dibujar)
      zona?.removeEventListener('touchstart', alTocar)
      window.removeEventListener('touchend', alDejarDeTocar)
      window.removeEventListener('touchcancel', alDejarDeTocar)
    }
  }, [quieto])

  const alRueda = (evento) => {
    if (!quieto) estado.current.extra = limitar(estado.current.extra - (evento.deltaY + evento.deltaX) * 2)
  }

  const alApretar = (evento) => {
    estado.current.arrastre = { x: evento.clientX, inicio: evento.clientX, tiempo: evento.timeStamp, vel: 0, movio: 0 }
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
  }

  const alMover = (evento) => {
    const a = estado.current.arrastre
    if (!a) return
    const grados = ((evento.clientX - a.x) / (telefonos.current[0]?.offsetWidth || 128)) * 40
    estado.current.angulo += grados
    a.vel = a.vel * 0.5 + (grados / Math.max(0.008, (evento.timeStamp - a.tiempo) / 1000)) * 0.5
    a.movio = Math.max(a.movio, Math.abs(evento.clientX - a.inicio))
    a.x = evento.clientX
    a.tiempo = evento.timeStamp
  }

  // Si casi no se movió fue un toque: va al teléfono que quedó debajo del dedo.
  const alSoltar = (evento) => {
    const a = estado.current.arrastre
    estado.current.arrastre = null
    if (!a) return
    if (a.movio > 8) {
      estado.current.extra = limitar(a.vel - (quieto ? 0 : NORMAL))
      return
    }
    const tocado = document.elementFromPoint?.(evento.clientX, evento.clientY)?.closest('[data-telefono]')
    if (tocado) navegar(rutaProductoHero(PRODUCTOS[Number(tocado.dataset.telefono)]))
  }

  // El toque ya lo resuelve alSoltar; el clic de los enlaces queda solo para
  // el teclado (Enter), que no pasa por el puntero.
  const alClic = (evento) => {
    if (evento.detail > 0) evento.preventDefault()
  }

  return (
    <div
      ref={escena}
      role="group"
      aria-label={t.descripcion}
      onWheel={alRueda}
      onPointerDown={alApretar}
      onPointerMove={alMover}
      onPointerUp={alSoltar}
      onPointerCancel={() => (estado.current.arrastre = null)}
      onClickCapture={alClic}
      className="relative h-[calc(var(--tel)*2.45)] w-full md:h-[calc(var(--tel)*2.75)] cursor-grab touch-pan-y select-none perspective-[calc(var(--tel)*9)] [--tel:min(24vw,6.5rem)] active:cursor-grabbing md:row-span-2 md:[--tel:8.75rem]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[86%] h-[calc(var(--tel)*0.5)] w-[calc(var(--tel)*3.6)] -translate-1/2 rounded-full bg-radial from-black/50 to-transparent to-70%" />
      <div ref={aro} className="absolute left-1/2 top-[47%] transform-3d">
        {PRODUCTOS.map((producto, indice) => (
          <TelefonoProducto
            key={producto.foto}
            producto={producto}
            indice={indice}
            ref={(elemento) => (telefonos.current[indice] = elemento)}
          />
        ))}
      </div>
    </div>
  )
}

export default AroTelefonos
