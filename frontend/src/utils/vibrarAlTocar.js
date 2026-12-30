// Vibración corta al tocar cualquier cosa que se pueda tocar (botones,
// enlaces, pestañas, casillas, opciones), en toda la tienda y el panel.
// Un solo "escuchador" para toda la página, así no hay que tocar cada botón.
// Funciona en celulares Android; el iPhone (Safari) no permite que una página
// haga vibrar el teléfono, así que ahí simplemente no pasa nada.

export const VIBRACION_MS = 40

const TOCABLES = [
  'button',
  'a[href]',
  'summary',
  'select',
  'label',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'input[type="submit"]',
  '[role="tab"]',
  '[role="button"]',
].join(',')

export const activarVibracion = ({
  documento = document,
  navegador = typeof navigator === 'undefined' ? {} : navigator,
} = {}) => {
  if (typeof navegador.vibrate !== 'function') return () => {}

  const alTocar = (evento) => {
    const elemento = evento.target instanceof Element ? evento.target.closest(TOCABLES) : null
    if (!elemento || elemento.disabled || elemento.getAttribute('aria-disabled') === 'true') return
    try {
      navegador.vibrate(VIBRACION_MS)
    } catch {
      // Si el navegador no deja vibrar, se sigue sin vibración.
    }
  }

  documento.addEventListener('click', alTocar, true)
  return () => documento.removeEventListener('click', alTocar, true)
}
