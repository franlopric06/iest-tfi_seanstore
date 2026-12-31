import { useId, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { CLASE_CAMPO } from './CampoFormulario.jsx'
import { TIPOS_FOTO } from '../../utils/archivoFoto.js'
import { armarPendientes } from '../../utils/fotosPendientes.js'
import textos from '../../data/textos.js'

const etiquetas = textos.panel.fotos

// Elegir varias fotos a la vez: cada una con su vista previa, su descripción
// y la marca de «generada con IA». Todavía no se suben; eso lo decide quien
// lo usa (al crear el producto o con el botón «Subir»).
const ElegirFotos = ({ fotos, alCambiar, primeraEsPrincipal = false }) => {
  const id = useId()
  const [descartadas, setDescartadas] = useState([])

  const agregar = (evento) => {
    const { validas, descartadas: malas } = armarPendientes([...(evento.target.files ?? [])], etiquetas)
    setDescartadas(malas)
    alCambiar([...fotos, ...validas])
    evento.target.value = ''
  }
  const cambiar = (foto, campo, valor) => alCambiar(fotos.map((otra) => (otra.id === foto.id ? { ...otra, [campo]: valor } : otra)))
  const quitar = (foto) => {
    if (foto.vista) URL.revokeObjectURL(foto.vista)
    alCambiar(fotos.filter((otra) => otra.id !== foto.id))
  }

  return (
    <div className="grid gap-3">
      <label htmlFor={`${id}-archivos`} className="flex cursor-pointer flex-col items-center gap-1 rounded-marca border-2 border-dashed border-magenta/40 bg-white p-5 text-center transition-colors hover:border-magenta hover:bg-magenta/5 has-focus-visible:ring-2 has-focus-visible:ring-magenta">
        <ImagePlus aria-hidden="true" size={28} className="text-magenta" />
        <span className="font-titulos text-violeta">{etiquetas.elegir}</span>
        <span className="text-sm text-grafito">{etiquetas.elegirAyuda}</span>
        <input id={`${id}-archivos`} type="file" multiple accept={TIPOS_FOTO.join(',')} onChange={agregar} className="sr-only" />
      </label>
      {descartadas.length > 0 && (
        <ul role="alert" className="grid gap-1 text-sm font-bold text-error">
          {descartadas.map((mala) => <li key={mala.nombre}>{etiquetas.descartada.replace('{nombre}', mala.nombre).replace('{problema}', mala.problema)}</li>)}
        </ul>
      )}
      {fotos.length > 0 && (
        <ul aria-label={etiquetas.paraSubir} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {fotos.map((foto, indice) => (
            <li key={foto.id} className="grid gap-2 rounded-marca border border-gris-claro bg-white p-2">
              <div className="relative">
                {foto.vista ? (
                  <img src={foto.vista} alt="" className="aspect-square w-full rounded-marca bg-gris-claro object-cover" />
                ) : (
                  <div aria-hidden="true" className="aspect-square w-full rounded-marca bg-gris-claro" />
                )}
                {primeraEsPrincipal && indice === 0 && (
                  <span className="absolute left-2 top-2 rounded-etiqueta bg-magenta px-2 py-0.5 text-xs font-extrabold text-white">{etiquetas.principal}</span>
                )}
                <button
                  type="button"
                  aria-label={etiquetas.quitar.replace('{nombre}', foto.archivo.name)}
                  onClick={() => quitar(foto)}
                  className="absolute right-2 top-2 grid size-9 place-items-center rounded-marca bg-white/90 text-error shadow-tarjeta hover:bg-error hover:text-white"
                >
                  <X aria-hidden="true" size={18} />
                </button>
              </div>
              <label className="grid gap-1 text-xs font-bold text-grafito">
                {etiquetas.alt}
                <input type="text" maxLength={160} value={foto.alt} placeholder={etiquetas.altVacio} onChange={(evento) => cambiar(foto, 'alt', evento.target.value)} className={`${CLASE_CAMPO} text-sm font-normal`} />
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm text-violeta">
                <input type="checkbox" checked={foto.generadaConIA} onChange={(evento) => cambiar(foto, 'generadaConIA', evento.target.checked)} className="size-5 accent-magenta" />
                {etiquetas.generadaConIA}
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ElegirFotos
