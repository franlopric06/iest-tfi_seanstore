// Descuentos en la tienda. El precio con descuento se calcula igual que en
// el servidor (redondeado a $10) para mostrar la vista previa en el panel.

export const precioConDescuento = (precioNormal, descuento) =>
  descuento > 0 ? Math.round((precioNormal * (100 - descuento)) / 100 / 10) * 10 : precioNormal

// El producto que llega de la API tiene descuento si trae porcentaje y el
// precio de antes es mayor al de ahora.
export const tieneDescuento = (producto) =>
  Number(producto?.descuento) > 0 && Number(producto?.precio_anterior) > Number(producto?.precio)

// "2027-01-06" → "06/01".
export const diaYMes = (fecha) => (fecha ? fecha.slice(8, 10) + '/' + fecha.slice(5, 7) : '')
