import { motion, useReducedMotion } from 'motion/react'
import textos from '../../data/textos.js'
import AroTelefonos from './AroTelefonos.jsx'

const ALTURAS_GOTAS = ['h-4', 'h-7', 'h-5', 'h-8', 'h-3', 'h-6']

const HeroSublimado = () => {
  const quieto = useReducedMotion()

  const numeroWhatsapp = import.meta.env.VITE_WHATSAPP
  const enlacePresupuesto = numeroWhatsapp
    ? `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(textos.hero.botones.mensajePresupuesto)}`
    : '/catalogo'

  const corteComa = textos.hero.titulo.indexOf(', ')
  const lineasTitulo =
    corteComa === -1
      ? [textos.hero.titulo]
      : [textos.hero.titulo.slice(0, corteComa + 1), textos.hero.titulo.slice(corteComa + 2)]

  return (
    <section className="relative overflow-hidden bg-violeta text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0">
        <div className="h-2 bg-magenta" />
        <div className="absolute inset-x-0 top-2 mx-auto flex max-w-7xl justify-between px-10">
          {ALTURAS_GOTAS.map((alto, indice) => (
            <motion.span
              key={`${alto}-${indice}`}
              style={{ originY: 0 }}
              className={`w-3 rounded-b-full bg-magenta ${alto} md:w-6`}
              animate={quieto ? { scaleY: 1 } : { scaleY: [0.55, 1.15] }}
              transition={
                quieto
                  ? { duration: 0 }
                  : {
                      duration: 3.2,
                      ease: 'easeInOut',
                      repeat: Infinity,
                      repeatType: 'mirror',
                      delay: indice * 0.4,
                    }
              }
            />
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-7 px-5 pb-8 pt-12 md:grid-cols-2 md:items-center md:gap-10 md:pb-16 md:pt-6">
        <div className="flex-1">
          <motion.h1
            aria-label={textos.hero.titulo}
            initial={quieto ? false : { y: 16 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="-skew-x-6 font-titulos text-[2rem] leading-none md:text-5xl lg:text-6xl"
          >
            {lineasTitulo.map((linea) => (
              <span key={linea} className="block">
                {linea}
              </span>
            ))}
          </motion.h1>

          <motion.p
            // Sin opacity 0 al empezar: el texto se ve desde el primer dibujo y
            // solo sube un poco. Así el navegador lo cuenta antes (mejor LCP).
            // En el celu no se muestra, para que la portada no quede tan larga.
            initial={quieto ? false : { y: 16 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
            className="mt-5 hidden max-w-xl text-lg text-white/90 md:block md:text-xl"
          >
            {textos.hero.bajada}
          </motion.p>

        </div>

        <AroTelefonos quieto={quieto} />

        <div className="flex flex-wrap justify-evenly gap-3 md:justify-start md:gap-4">
          <a
            href="/catalogo"
            className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-marca bg-magenta px-4 py-2 text-center font-titulos text-xs leading-tight md:px-6 text-white transition-colors hover:bg-magenta/90 focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 focus-visible:ring-offset-violeta md:min-h-11 md:justify-start md:text-base"
          >
            {textos.hero.botones.verCatalogo}
          </a>
          <a
            href={enlacePresupuesto}
            className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-marca border-2 border-white px-4 py-2 text-center font-titulos text-xs leading-tight md:px-6 text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 focus-visible:ring-offset-violeta md:min-h-11 md:justify-start md:text-base"
          >
            {textos.hero.botones.pedirPresupuesto}
          </a>
        </div>
      </div>
    </section>
  )
}

export default HeroSublimado
