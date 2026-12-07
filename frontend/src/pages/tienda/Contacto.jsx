import { Clock, Mail, MapPin, MessageCircle } from 'lucide-react'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import { armarEnlaceWhatsApp } from '../../utils/whatsapp.js'
import negocio from '../../data/negocio.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.contacto

// /contacto (RF26). Dirección, horarios y email aparecen solo cuando están
// cargados en data/negocio.js; con dirección se muestra el mapa.
const Contacto = () => {
  const whatsapp = armarEnlaceWhatsApp(t.mensaje)
  const ubicacion = negocio.direccion ?? negocio.ciudad

  return (
    <section className="mx-auto max-w-4xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} />
      <h1 className="mb-2 text-2xl md:text-3xl">{t.titulo}</h1>
      <p className="mb-6 text-grafito">{t.bajada}</p>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid content-start gap-5 rounded-marca bg-white p-5 shadow-tarjeta">
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-start rounded-marca bg-whatsapp px-4 font-titulos text-sm text-whatsapp-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
            >
              <MessageCircle aria-hidden="true" className="h-5 w-5" />
              {t.whatsapp}
            </a>
          )}
          <div>
            <h2 className="flex items-center gap-2 text-lg"><MapPin aria-hidden="true" className="h-5 w-5 text-magenta" />{t.direccion}</h2>
            <p>{ubicacion}</p>
          </div>
          {negocio.horarios && (
            <div>
              <h2 className="flex items-center gap-2 text-lg"><Clock aria-hidden="true" className="h-5 w-5 text-magenta" />{t.horarios}</h2>
              <ul>{negocio.horarios.map((horario) => <li key={horario}>{horario}</li>)}</ul>
            </div>
          )}
          {negocio.email && (
            <div>
              <h2 className="flex items-center gap-2 text-lg"><Mail aria-hidden="true" className="h-5 w-5 text-magenta" />{t.email}</h2>
              <a href={`mailto:${negocio.email}`} className="text-magenta underline">{negocio.email}</a>
            </div>
          )}
        </div>
        {negocio.direccion && (
          <iframe
            title={t.mapa}
            src={`https://www.google.com/maps?q=${encodeURIComponent(negocio.direccion)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="min-h-72 w-full rounded-marca border-0 shadow-tarjeta"
          />
        )}
      </div>
    </section>
  )
}

export default Contacto
