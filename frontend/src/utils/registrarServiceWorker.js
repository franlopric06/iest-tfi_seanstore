// Aplicación instalable (PWA): registra el service worker (public/sw.js), que
// guarda una copia de la tienda para que cargue rápido y se pueda instalar en
// el celular o la compu. Solo en la página publicada: mientras se programa
// (npm run dev) quedaría mostrando versiones viejas.
// Si el navegador no lo admite o falla, la tienda funciona igual.
export const registrarServiceWorker = async ({
  produccion = import.meta.env.PROD,
  navegador = typeof navigator === 'undefined' ? {} : navigator,
} = {}) => {
  if (!produccion || !('serviceWorker' in navegador)) return false
  try {
    await navegador.serviceWorker.register('/sw.js', { scope: '/' })
    return true
  } catch {
    return false
  }
}
