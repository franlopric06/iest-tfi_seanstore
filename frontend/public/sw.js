// Service worker de Sean's Store (aplicación instalable).
// Guarda una copia de la tienda en el celular o la compu para que abra rápido
// y se pueda instalar. Reglas:
// - Solo guarda archivos de esta misma página (la tienda, sus imágenes y su
//   código). Nunca la API: productos, stock, pedidos, pagos y cuentas siempre
//   se piden al servidor, así nunca se muestran precios ni stock viejos.
// - Las páginas se piden primero a internet; si no hay conexión, se usa la
//   última copia guardada.
// - Los archivos de /assets/ tienen la versión en el nombre, así que se
//   guardan una vez y se usan desde la copia.
// Cambiar VERSION hace que se borren las copias viejas.

const VERSION = 'seanstore-v1'
const PAGINA = '/index.html'

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSION).then((cache) => cache.add(PAGINA)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((clave) => clave !== VERSION).map((clave) => caches.delete(clave))))
      .then(() => self.clients.claim()),
  )
})

const guardar = async (pedido, respuesta) => {
  if (respuesta.ok) {
    const cache = await caches.open(VERSION)
    await cache.put(pedido, respuesta.clone())
  }
  return respuesta
}

// Páginas: primero internet; sin conexión, la última copia de la tienda.
const pagina = async (pedido) => {
  try {
    return await guardar(PAGINA, await fetch(pedido))
  } catch {
    return (await caches.match(PAGINA)) ?? Response.error()
  }
}

// Código e imágenes: la copia si ya está; si no, internet (y se guarda).
const archivo = async (pedido) => (await caches.match(pedido)) ?? guardar(pedido, await fetch(pedido))

self.addEventListener('fetch', (evento) => {
  const { request } = evento
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    evento.respondWith(pagina(request))
    return
  }
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/img/')) {
    evento.respondWith(archivo(request))
  }
})
