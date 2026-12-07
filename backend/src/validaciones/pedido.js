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

  // El diseño es opcional acá: los productos con diseño propio no lo llevan.
  // Si el producto es personalizable, el servidor lo exige al crear el pedido.
  const tieneDiseno = item.diseno_url !== undefined && item.diseno_url !== null && item.diseno_url !== "";
  if (tieneDiseno && !esDisenoNuestro(item.diseno_url)) {
    return { error: `${posicion}: el diseño no es válido, subilo de nuevo.` };
  }

  const nota = texto(item.nota, { maximo: 500 });
  if (nota === null) return { error: `${posicion}: la nota puede tener hasta 500 caracteres.` };

  return {
    item: { slug, cantidad, talle: talle || null, color: color || null, diseno_url: tieneDiseno ? item.diseno_url : null, nota: nota || null },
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
  let envio = { provincia: null, localidad: null, codigo_postal: null };
  if (tipoEntrega === "envio") {
    direccion = texto(cuerpo.direccion_envio, { minimo: 5, maximo: 300 });
    if (!direccion) return { error: "Falta la calle y el número." };
    const provincia = typeof cuerpo.provincia === "string" ? cuerpo.provincia : "";
    if (!/^[a-z-]{2,40}$/.test(provincia)) return { error: "Elegí la provincia." };
    const localidad = texto(cuerpo.localidad, { minimo: 2, maximo: 80 });
    if (!localidad) return { error: "Falta la localidad." };
    const codigoPostal = texto(cuerpo.codigo_postal, { minimo: 4, maximo: 10 });
    if (!codigoPostal || !/^[A-Za-z]?\d{4}[A-Za-z]{0,3}$/.test(codigoPostal)) {
      return { error: "Revisá el código postal (por ejemplo, 5340)." };
    }
    envio = { provincia, localidad, codigo_postal: codigoPostal.toUpperCase() };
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
      ...envio,
      metodo_pago: metodoPago,
      items,
    },
  };
};
