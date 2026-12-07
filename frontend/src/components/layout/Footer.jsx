import { CirclePlay, Undo2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import textos from '../../data/textos.js'
import textosCompra from '../../data/textosCompra.js'
import negocio from '../../data/negocio.js'

const t = textosCompra.ayuda
const FOCO = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 focus-visible:ring-offset-violeta'

const ENLACES_AYUDA = [
  ['/seguimiento', t.seguimiento],
  ['/contacto', t.contacto],
  ['/terminos', t.terminos],
  ['/privacidad', t.privacidad],
  ['/cambios-y-devoluciones', t.cambios],
]

const Footer = () => (
  <footer className="bg-violeta text-white">
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:grid-cols-3">
      <div className="space-y-4">
        <img
          src="/img/isotipo-seanstore-fondo.webp"
          alt={textos.footer.altIsotipo}
          loading="lazy"
          decoding="async"
          width="128"
          height="128"
          className="h-16 w-auto"
        />
        <p className="font-titulos text-xl">{textos.footer.descripcion}</p>
        {/* Enlace al video promocional en YouTube (consigna 4.2: el link va en el sitio). */}
        <a
          href={textos.footer.urlVideo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={textos.footer.videoAccesible}
          className={`inline-flex min-h-11 items-center gap-2 rounded-marca font-bold text-amarillo underline-offset-4 hover:underline ${FOCO}`}
        >
          <CirclePlay aria-hidden="true" size={22} />
          {textos.footer.video}
        </a>
      </div>
      <div>
        <h2 className="mb-2 text-lg">{textos.footer.contactoTitulo}</h2>
        <p className="text-white/80">{textos.footer.contacto}</p>
        <p className="text-white/80">{negocio.direccion ?? negocio.ciudad}</p>
        {negocio.horarios?.map((horario) => (
          <p key={horario} className="text-white/80">{horario}</p>
        ))}
      </div>
      <nav aria-labelledby="titulo-ayuda">
        <h2 id="titulo-ayuda" className="mb-2 text-lg">{t.titulo}</h2>
        <ul className="grid gap-1">
          {ENLACES_AYUDA.map(([ruta, texto]) => (
            <li key={ruta}>
              <Link to={ruta} className={`inline-flex min-h-9 items-center rounded-marca text-white/90 underline-offset-4 hover:underline ${FOCO}`}>
                {texto}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to="/arrepentimiento"
          className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-marca border-2 border-amarillo px-4 font-titulos text-sm text-amarillo hover:bg-amarillo hover:text-violeta ${FOCO}`}
        >
          <Undo2 aria-hidden="true" size={18} />
          {t.arrepentimiento}
        </Link>
      </nav>
      <p className="border-t border-white/30 pt-6 text-sm text-white/80 md:col-span-3">
        {textos.footer.aviso}
      </p>
    </div>
  </footer>
)

export default Footer
