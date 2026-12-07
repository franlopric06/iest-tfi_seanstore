// Códigos que ve el cliente: SS-0042 para un pedido y ARR-0007 para un
// pedido de arrepentimiento. Salen del id de la base, así nunca se repiten.

const conCeros = (numero) => String(numero).padStart(4, "0");

export const codigoPedido = (id) => `SS-${conCeros(id)}`;

export const codigoArrepentimiento = (id) => `ARR-${conCeros(id)}`;

export const esCodigoPedido = (texto) => /^SS-\d{4,7}$/.test(String(texto ?? "").trim().toUpperCase());
