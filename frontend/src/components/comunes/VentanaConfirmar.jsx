import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { BOTON_PELIGRO_LLENO, BOTON_PRIMARIO, BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import { CLASE_CAMPO } from '../admin/CampoFormulario.jsx'

// Ventana propia para confirmar algo importante (en vez del aviso del
// navegador). Con "motivo" pide además por qué, con un mínimo de 3 letras.
// Lo que va adentro (children) se muestra debajo del texto, como un resumen.
// Se cierra con «Volver», con Escape o tocando afuera, y el foco vuelve al
// botón que la abrió. alConfirmar(motivo) puede ser async: mientras tanto
// los botones quedan deshabilitados y si falla se muestra el error.
const VentanaConfirmar = ({ abierta, titulo, texto, children, motivo, textoConfirmar, textoVolver, peligro = false, alConfirmar, alCerrar }) => {
  const quieto = useReducedMotion()
  const id = useId()
  const [escrito, setEscrito] = useState('')
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const primero = useRef(null)
  const anterior = useRef(null)

  useEffect(() => {
    if (!abierta) return undefined
    anterior.current = document.activeElement
    primero.current?.focus()
    const alTeclear = (evento) => evento.key === 'Escape' && !guardando && alCerrar()
    document.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('keydown', alTeclear)
      anterior.current?.focus?.()
    }
  }, [abierta, alCerrar, guardando])

  const confirmar = async (evento) => {
    evento.preventDefault()
    const limpio = escrito.trim()
    if (motivo && limpio.length < 3) {
      setAviso(motivo.corto)
      return
    }
    setGuardando(true)
    setAviso(null)
    try {
      await alConfirmar(motivo ? limpio : undefined)
      setEscrito('')
    } catch (error) {
      setAviso(error.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <AnimatePresence>
      {abierta && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-violeta/60 p-4"
          initial={quieto ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={quieto ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
          onMouseDown={(evento) => evento.target === evento.currentTarget && !guardando && alCerrar()}
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-titulo`}
            aria-describedby={`${id}-texto`}
            onSubmit={confirmar}
            noValidate
            className={`grid w-full max-w-md gap-4 rounded-marca border-t-4 bg-white p-5 shadow-elevada ${peligro ? 'border-error' : 'border-magenta'}`}
            initial={quieto ? false : { y: 16, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={quieto ? undefined : { y: 16, scale: 0.97 }}
          >
            <h2 id={`${id}-titulo`} className="font-titulos text-xl text-violeta">{titulo}</h2>
            {children}
            <p id={`${id}-texto`} className="text-sm text-grafito">{texto}</p>
            {motivo && (
              <div className="grid gap-1 text-sm text-grafito">
                <label htmlFor={`${id}-motivo`} className="font-bold">{motivo.etiqueta}</label>
                <textarea
                  ref={primero}
                  id={`${id}-motivo`}
                  rows={3}
                  maxLength={300}
                  value={escrito}
                  onChange={(evento) => setEscrito(evento.target.value)}
                  aria-invalid={Boolean(aviso)}
                  aria-describedby={`${id}-ayuda`}
                  className={`${CLASE_CAMPO} py-2`}
                />
                <p id={`${id}-ayuda`}>{motivo.ayuda}</p>
              </div>
            )}
            {aviso && <p role="alert" className="text-sm font-bold text-error">{aviso}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" disabled={guardando} onClick={alCerrar} className={BOTON_SECUNDARIO}>{textoVolver}</button>
              <button ref={motivo ? undefined : primero} type="submit" disabled={guardando} className={peligro ? BOTON_PELIGRO_LLENO : BOTON_PRIMARIO}>
                {textoConfirmar}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default VentanaConfirmar
