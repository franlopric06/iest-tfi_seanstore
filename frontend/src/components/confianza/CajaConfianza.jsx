import { Lock, MailCheck, ShieldCheck } from 'lucide-react'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.confianza
const ICONOS = [Lock, ShieldCheck, MailCheck]

// Recuadro "Pago 100% protegido" del paso de pago: explica en simple por qué
// es seguro pagar acá (datos cifrados, Mercado Pago y seguimiento por email).
const CajaConfianza = ({ compacta = false }) => (
  <section aria-labelledby="titulo-confianza" className="rounded-marca border border-exito/30 bg-exito/5 p-4">
    <h2 id="titulo-confianza" className="flex items-center gap-2 text-base text-exito">
      <ShieldCheck aria-hidden="true" size={20} />
      {t.titulo}
    </h2>
    <ul className={`mt-3 grid gap-3 ${compacta ? '' : 'sm:grid-cols-3'}`}>
      {t.puntos.map((punto, indice) => {
        const Icono = ICONOS[indice]
        return (
          <li key={punto.titulo} className="flex gap-2 text-sm">
            <Icono aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-violeta" />
            <span>
              <strong className="block text-violeta">{punto.titulo}</strong>
              <span className="text-grafito">{punto.texto}</span>
            </span>
          </li>
        )
      })}
    </ul>
    <MediosDePago />
  </section>
)

// Medios que acepta Mercado Pago, en texto (sin logos de terceros).
export const MediosDePago = () => (
  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-exito/20 pt-3">
    <span className="text-xs font-bold text-grafito">{t.medios}</span>
    {t.mediosLista.map((medio) => (
      <span key={medio} className="rounded-marca border border-gris-claro bg-white px-2 py-0.5 text-xs font-bold text-violeta">
        {medio}
      </span>
    ))}
  </div>
)

export default CajaConfianza
