import { email, enteroEntre, telefono, texto } from "./comunes.js";
import { esFotoDeBlob } from "../services/almacenamiento.js";

// Revisa en el servidor todo lo que llega del checkout (10-SEGURIDAD.md:
// nunca se confía en el navegador). Los precios NO vienen del navegador:
// se buscan en la base al crear el pedido.

export const MAXIMO_ITEMS = 30;

// El diseño tiene que ser una imagen que subimos nosotros a Vercel Blob
// (POST /api/disenos), no cualquier dirección de internet.
const esDisenoNuestro = (url) =>
  typeof url === "string" && url.length <= 500 && esFotoDeBlob(url) && url.includes("/disenos/");

const validarItem = (item, indice) => {
  const posicion = `Producto ${indice + 1}`;
  if (!item || typeof item !== "object") return { error: `${posicion}: faltan datos.` };

  const slug = texto(item.slug, { minimo: 1, maximo: 140 });
  if (!slug) return { error: `${posicion}: no sabemos qué producto es.` };

  const cantidad = enteroEntre(item.cantidad, 1, 500);
  if (!cantidad) return { error: `${posicion}: la cantidad tiene que ser entre 1 y 500.` };

  const talle = texto(item.talle, { maximo: 10 });
  const color = texto(item.color, { maximo: 30 });
  if (talle === null || color === null) return { error: `${posicion}: el talle o el color no son válidos.` };

  if (!esDisenoNuestro(item.diseno_url)) {
    return { error: `${posicion}: falta subir tu diseño.` };
  }

  const nota = texto(item.nota, { maximo: 500 });
  if (nota === null) return { error: `${posicion}: la nota puede tener hasta 500 caracteres.` };

  return {
    item: { slug, cantidad, talle: talle || null, color: color || null, diseno_url: item.diseno_url, nota: nota || null },
  };
};

export const validarPedido = (cuerpo = {}) => {
  const nombre = texto(cuerpo.nombre, { minimo: 2, maximo: 100 });
  if (!nombre) return { error: "Falta tu nombre." };

  const correo = email(cuerpo.email);
  if (!correo) return { error: "Revisá tu email." };

  const tel = telefono(cuerpo.telefono);
  if (!tel) return { error: "Revisá tu teléfono." };

  const tipoEntrega = cuerpo.tipo_entrega;
  if (!["retiro", "envio"].includes(tipoEntrega)) return { error: "Elegí cómo querés recibir tu pedido." };

  let direccion = null;
  if (tipoEntrega === "envio") {
    direccion = texto(cuerpo.direccion_envio, { minimo: 5, maximo: 300 });
    if (!direccion) return { error: "Falta la dirección de envío." };
  }

  const metodoPago = cuerpo.metodo_pago;
  if (!["mercadopago", "en_local"].includes(metodoPago)) return { error: "Elegí cómo querés pagar." };
  if (metodoPago === "en_local" && tipoEntrega !== "retiro") {
    return { error: "Pagar en el local solo se puede si retirás el pedido." };
  }

  if (!Array.isArray(cuerpo.items) || cuerpo.items.length === 0) {
    return { error: "Tu carrito está vacío." };
  }
  if (cuerpo.items.length > MAXIMO_ITEMS) {
    return { error: `Podés comprar hasta ${MAXIMO_ITEMS} productos distintos por pedido.` };
  }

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
      direccion_envio: direccion,
      metodo_pago: metodoPago,
      items,
    },
  };
};
