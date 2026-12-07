import { useEffect, useId, useState } from 'react'
import { ImageUp } from 'lucide-react'
import { subirDiseno } from '../../services/compras.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.diseno
const TIPOS = ['image/png', 'image/jpeg']
const PESO_MAXIMO = 4 * 1024 * 1024

// Zona para elegir la imagen del diseño (RF06). Revisa tipo y peso antes de
// subirla (el servidor lo vuelve a revisar) y muestra una miniatura.
const SubirDiseno = ({ diseno, alSubir }) => {
  const id = useId()
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState(null)
  const [vista, setVista] = useState(null)

  // La miniatura es una dirección temporal del navegador: se libera al cambiarla.
  useEffect(() => () => vista && URL.revokeObjectURL(vista), [vista])

  const elegir = async (evento) => {
    const archivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!archivo) return
    setError(null)
    if (!TIPOS.includes(archivo.type)) {
      setError(t.errorTipo)
      return
    }
    if (archivo.size > PESO_MAXIMO) {
      setError(t.errorPeso)
      return
    }
    setSubiendo(true)
    try {
      const { url } = await subirDiseno(archivo)
      setVista(URL.createObjectURL(archivo))
      alSubir({ url, nombre: archivo.name })
    } catch (errorSubida) {
      setError(errorSubida.message)
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <div className="grid gap-2">
      <label
        htmlFor={id}
        className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-marca border-2 border-dashed border-violeta/40 bg-white p-4 text-center text-sm transition-colors hover:border-magenta has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-magenta"
      >
        {diseno && vista ? (
          <>
            <img src={vista} alt={t.altMiniatura} className="h-20 w-20 rounded-marca object-contain" />
            <span className="font-bold break-all">{diseno.nombre}</span>
            <span className="text-magenta underline">{t.cambiar}</span>
          </>
        ) : (
          <>
            <ImageUp aria-hidden="true" className="h-7 w-7 text-magenta" />
            <span>{subiendo ? t.subiendo : t.zona}</span>
          </>
        )}
        <input
          id={id}
          type="file"
          accept="image/png,image/jpeg"
          onChange={elegir}
          disabled={subiendo}
          aria-describedby={error ? `${id}-error` : undefined}
          className="sr-only"
        />
      </label>
      <p role="status" className="sr-only">
        {subiendo ? t.subiendo : ''}
      </p>
      {error && (
        <p id={`${id}-error`} className="text-sm font-bold text-error">
          {error}
        </p>
      )}
    </div>
  )
}

export default SubirDiseno
