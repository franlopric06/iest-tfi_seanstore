// Ruta del catálogo para un teléfono del hero: su categoría, mostrando solo
// ese producto.
const rutaProductoHero = (producto) =>
  `/catalogo/${producto.categoria}?buscar=${encodeURIComponent(producto.buscar)}`

export default rutaProductoHero
