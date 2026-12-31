// Descuento de un producto: un porcentaje entero de 1 a 90 sobre el precio
// normal, con una fecha de fin opcional. El precio con descuento se redondea
// a $10 para que quede prolijo en la tarjeta.

export const precioConDescuento = (precioNormal, descuento) =>
  descuento > 0 ? Math.round((precioNormal * (100 - descuento)) / 100 / 10) * 10 : precioNormal;

const esFecha = (texto) => typeof texto === "string" && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto));

// null si está todo bien; si no, el mensaje para el panel.
export const validarDescuento = ({ descuento, descuento_hasta: hasta }) => {
  if (descuento !== undefined && descuento !== 0 && (!Number.isInteger(descuento) || descuento < 1 || descuento > 90)) {
    return "El descuento tiene que ser un porcentaje entero entre 1 y 90.";
  }
  if (hasta !== undefined && hasta !== null && !esFecha(hasta)) {
    return "La fecha de fin del descuento no es válida.";
  }
  return null;
};

// Lo que se guarda en la base: lo que se cobra (precio), el precio normal
// aparte (precio_anterior, solo si hay descuento), el porcentaje y la fecha.
export const preciosParaGuardar = ({ precio, descuento = 0, descuento_hasta: hasta = null }) => ({
  precio: precioConDescuento(precio, descuento),
  precioAnterior: descuento > 0 ? precio : null,
  descuento: descuento > 0 ? descuento : 0,
  hasta: descuento > 0 ? hasta : null,
});
