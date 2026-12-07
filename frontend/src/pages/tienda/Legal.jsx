import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import legales from '../../data/legales.js'
import negocio from '../../data/negocio.js'

// Páginas legales (RF32): /terminos, /privacidad y /cambios-y-devoluciones.
// El contenido está en data/legales.js; "pagina" es la clave de ese archivo.
const Legal = ({ pagina }) => {
  const contenido = legales[pagina]
  const titular = [negocio.titular, negocio.cuit && `CUIT ${negocio.cuit}`].filter(Boolean).join(' · ')

  return (
    <article className="mx-auto max-w-3xl px-5 pb-16 pt-8">
      <MetaPagina titulo={`${contenido.titulo} · Sean's Store`} descripcion={contenido.seo} />
      <h1 className="mb-6 text-2xl md:text-3xl">{contenido.titulo}</h1>
      <div className="grid gap-6">
        {contenido.secciones.map((seccion) => (
          <section key={seccion.titulo} className="grid gap-2">
            <h2 className="text-lg">{seccion.titulo}</h2>
            {seccion.parrafos.map((parrafo) => (
              <p key={parrafo} className="leading-relaxed">{parrafo}</p>
            ))}
          </section>
        ))}
      </div>
      {titular && <p className="mt-8 border-t border-gris-claro pt-4 text-sm text-grafito">{titular}</p>}
    </article>
  )
}

export default Legal
