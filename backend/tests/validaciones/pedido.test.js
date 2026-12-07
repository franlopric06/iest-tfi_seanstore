import { describe, expect, it } from "vitest";
import { validarPedido } from "../../src/validaciones/pedido.js";
import { DISENO, pedidoValido } from "../ayudas/pedidos.js";

describe("validarPedido (etapa 2 · RF12)", () => {
  it("acepta un pedido completo y deja el email en minúsculas y el teléfono sin espacios", () => {
    const { datos, error } = validarPedido(pedidoValido());
    expect(error).toBeUndefined();
    expect(datos.email).toBe("lucia@ejemplo.com");
    expect(datos.telefono).toBe("+5493837123456");
    expect(datos.items[0]).toEqual({ slug: "taza-ceramica", cantidad: 2, talle: null, color: "Negro", diseno_url: DISENO, nota: null });
  });

  it("no toma ningún precio del navegador", () => {
    const { datos } = validarPedido(pedidoValido({ items: [{ slug: "taza-ceramica", cantidad: 1, precio: 1, diseno_url: DISENO }] }));
    expect(datos.items[0]).not.toHaveProperty("precio");
  });

  it.each([
    [{ nombre: "" }, "Falta tu nombre."],
    [{ email: "lucia@" }, "Revisá tu email."],
    [{ telefono: "abc" }, "Revisá tu teléfono."],
    [{ tipo_entrega: "avion" }, "Elegí cómo querés recibir tu pedido."],
    [{ tipo_entrega: "envio", metodo_pago: "mercadopago" }, "Falta la calle y el número."],
    [{ tipo_entrega: "envio", direccion_envio: "San Martín 123", metodo_pago: "mercadopago" }, "Elegí la provincia."],
    [{ tipo_entrega: "envio", direccion_envio: "San Martín 123", provincia: "catamarca", metodo_pago: "mercadopago" }, "Falta la localidad."],
    [{ tipo_entrega: "envio", direccion_envio: "San Martín 123", provincia: "catamarca", localidad: "Tinogasta", codigo_postal: "53", metodo_pago: "mercadopago" }, "Revisá el código postal (por ejemplo, 5340)."],
    [{ metodo_pago: "bitcoin" }, "Elegí cómo querés pagar."],
    [{ tipo_entrega: "envio", direccion_envio: "San Martín 123", provincia: "catamarca", localidad: "Tinogasta", codigo_postal: "5340", metodo_pago: "en_local" }, "Pagar en el local solo se puede si retirás el pedido."],
    [{ items: [] }, "Tu carrito está vacío."],
  ])("rechaza %o", (cambio, mensaje) => {
    expect(validarPedido(pedidoValido(cambio)).error).toBe(mensaje);
  });

  it("rechaza cantidades fuera de 1 a 500", () => {
    const { error } = validarPedido(pedidoValido({ items: [{ slug: "taza", cantidad: 501, diseno_url: DISENO }] }));
    expect(error).toBe("Producto 1: la cantidad tiene que ser entre 1 y 500.");
  });

  it("si viene un diseño, tiene que estar en nuestro almacenamiento (no cualquier dirección)", () => {
    const ajeno = validarPedido(pedidoValido({ items: [{ slug: "taza", cantidad: 1, diseno_url: "https://otro-sitio.com/disenos/a.png" }] }));
    expect(ajeno.error).toBe("Producto 1: el diseño no es válido, subilo de nuevo.");
  });

  it("acepta productos sin diseño subido (los que ya traen su diseño)", () => {
    const { datos, error } = validarPedido(pedidoValido({ items: [{ slug: "botella-no-pares", cantidad: 1 }] }));
    expect(error).toBeUndefined();
    expect(datos.items[0].diseno_url).toBeNull();
  });

  it("acepta envío con dirección y pago con Mercado Pago", () => {
    const { datos } = validarPedido(pedidoValido({ tipo_entrega: "envio", direccion_envio: "San Martín 123", provincia: "catamarca", localidad: "Tinogasta", codigo_postal: "k5340", metodo_pago: "mercadopago" }));
    expect(datos.direccion_envio).toBe("San Martín 123");
    expect(datos).toMatchObject({ provincia: "catamarca", localidad: "Tinogasta", codigo_postal: "K5340" });
  });
});
