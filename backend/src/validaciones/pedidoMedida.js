import { email, enteroEntre, telefono, texto } from "./comunes.js";
import { esFotoDeBlob } from "../services/almacenamiento.js";

// Pedido a medida que arma el negocio desde el panel después de hablar con el
// cliente por WhatsApp (etapa 2). Acá el precio sí lo pone el negocio.

const MAXIMO_ITEMS = 10;
const MAXIMO_PRECIO = 100000000;

const importe = (valor, { minimo }) => {
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < minimo || numero > MAXIMO_PRECIO) return null;
  return Math.round(numero * 100) / 100;
};

const esDiseno = (url) =>
  typeof url === "string" && url.length <= 500 && esFotoDeBlob(url) && url.includes("/disenos/");

const validarItem = (item, indice) => {
  const posicion = `Producto ${indice + 1}`;
  if (!item || typeof item !== "object") return { error: `${posicion}: faltan datos.` };
  const productoId = enteroEntre(item.producto_id, 1, 2147483647);
  if (!productoId) return { error: `${posicion}: elegí el producto.` };
  const cantidad = enteroEntre(item.cantidad, 1, 500);
  if (!cantidad) return { error: `${posicion}: la cantidad tiene que ser entre 1 y 500.` };
  const precio = importe(item.precio_unitario, { minimo: 1 });
  if (!precio) return { error: `${posicion}: revisá el precio.` };
  const talle = texto(item.talle, { maximo: 10 });
  const color = texto(item.color, { maximo: 30 });
  if (talle === null || color === null) return { error: `${posicion}: el talle o el color no son válidos.` };
  const nota = texto(item.nota, { maximo: 500 });
  if (nota === null) return { error: `${posicion}: la descripción puede tener hasta 500 caracteres.` };
  const tieneDiseno = Boolean(item.diseno_url);
  if (tieneDiseno && !esDiseno(item.diseno_url)) return { error: `${posicion}: subí el diseño de nuevo.` };
  return {
    item: {
      producto_id: productoId,
      cantidad,
      precio_unitario: precio,
      talle: talle || null,
      color: color || null,
      nota: nota || null,
      diseno_url: tieneDiseno ? item.diseno_url : null,
    },
  };
};

export const validarPedidoMedida = (cuerpo = {}) => {
  const nombre = texto(cuerpo.nombre, { minimo: 2, maximo: 100 });
  if (!nombre) return { error: "Falta el nombre del cliente." };
  const correo = email(cuerpo.email);
  if (!correo) return { error: "Revisá el email del cliente: ahí le llega el enlace de pago." };
  const tel = telefono(cuerpo.telefono);
  if (!tel) return { error: "Revisá el teléfono del cliente." };

  const tipoEntrega = cuerpo.tipo_entrega;
  if (!["retiro", "envio"].includes(tipoEntrega)) return { error: "Elegí retiro o envío." };
  let envio = { direccion_envio: null, provincia: null, localidad: null, codigo_postal: null, costo_envio: 0 };
  if (tipoEntrega === "envio") {
    const direccion = texto(cuerpo.direccion_envio, { minimo: 5, maximo: 300 });
    const provincia = texto(cuerpo.provincia, { minimo: 2, maximo: 40 });
    const localidad = texto(cuerpo.localidad, { minimo: 2, maximo: 80 });
    const codigoPostal = texto(cuerpo.codigo_postal, { maximo: 10 });
    if (!direccion || !provincia || !localidad) return { error: "Completá la dirección, la localidad y la provincia." };
    const costo = importe(cuerpo.costo_envio ?? 0, { minimo: 0 });
    if (costo === null) return { error: "Revisá el costo del envío." };
    envio = {
      direccion_envio: direccion,
      provincia,
      localidad,
      codigo_postal: codigoPostal ? codigoPostal.toUpperCase() : null,
      costo_envio: costo,
    };
  }

  if (!Array.isArray(cuerpo.items) || cuerpo.items.length === 0) return { error: "Agregá al menos un producto." };
  if (cuerpo.items.length > MAXIMO_ITEMS) return { error: `Hasta ${MAXIMO_ITEMS} productos por pedido.` };
  const items = [];
  for (const [indice, item] of cuerpo.items.entries()) {
    const resultado = validarItem(item, indice);
    if (resultado.error) return { error: resultado.error };
    items.push(resultado.item);
  }

  return {
    datos: {
      nombre,
      email: correo,
      telefono: tel,
      tipo_entrega: tipoEntrega,
      ...envio,
      items,
      enviar_email: cuerpo.enviar_email !== false,
    },
  };
};
