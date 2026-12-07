import { describe, expect, it } from "vitest";
import { emailConfirmacion, escapar } from "../../src/services/plantillasEmail.js";
import { firmaValida } from "../../src/services/mercadopago.js";
import { crearLimitePorIp } from "../../src/middleware/limitePorIp.js";
import { codigoArrepentimiento, codigoPedido, esCodigoPedido } from "../../src/utils/codigos.js";

describe("códigos", () => {
  it("arma SS-0042 y ARR-0007 y reconoce códigos de pedido", () => {
    expect(codigoPedido(42)).toBe("SS-0042");
    expect(codigoArrepentimiento(7)).toBe("ARR-0007");
    expect(esCodigoPedido("ss-0042")).toBe(true);
    expect(esCodigoPedido("SS-42")).toBe(false);
  });
});

describe("plantillas de email", () => {
  it("escapa el HTML que escribe el cliente", () => {
    expect(escapar('<script>"x"</script>')).toBe("&lt;script&gt;&quot;x&quot;&lt;/script&gt;");
    const { html } = emailConfirmacion(
      { codigo: "SS-0042", nombre_cliente: "<b>Lucía</b>", email: "l@e.com", total: "100", metodo_pago: "en_local", tipo_entrega: "retiro" },
      [{ nombre_producto: "Taza", cantidad: 1, precio_unitario: "100" }],
    );
    expect(html).not.toContain("<b>Lucía</b>");
    expect(html).toContain("&lt;b&gt;Lucía&lt;/b&gt;");
  });
});

describe("firma del webhook de Mercado Pago", () => {
  it("rechaza firmas incompletas o sin secreto", () => {
    expect(firmaValida({ firma: "ts=1", idPago: "1", secreto: "s" })).toBe(false);
    expect(firmaValida({ firma: "ts=1,v1=aa", idPago: "1", secreto: "" })).toBe(false);
  });
});

describe("limitePorIp", () => {
  it("deja pasar hasta el máximo y después responde 429 hasta que pasa la ventana", () => {
    let ahora = 0;
    const limite = crearLimitePorIp({ maximo: 2, ventanaMs: 1000, ahora: () => ahora });
    const respuestas = [];
    const res = { status: (codigo) => ({ json: () => respuestas.push(codigo) }) };
    const pasar = () => limite({ ip: "1.1.1.1" }, res, () => respuestas.push("ok"));
    pasar();
    pasar();
    pasar();
    ahora = 1000;
    pasar();
    expect(respuestas).toEqual(["ok", "ok", 429, "ok"]);
  });
});
