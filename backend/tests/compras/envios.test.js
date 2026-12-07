import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { baseSimulada, pedidoValido } from "../ayudas/pedidos.js";
import { numeroPostal } from "../../src/services/envios.js";

const { consultaSimulada, emailSimulado, preferenciaSimulada } = vi.hoisted(() => ({
  consultaSimulada: vi.fn(),
  emailSimulado: vi.fn(),
  preferenciaSimulada: vi.fn(),
}));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));
vi.mock("../../src/services/mercadopago.js", async (original) => ({
  ...(await original()),
  crearPreferencia: preferenciaSimulada,
}));

const { default: app } = await import("../../src/app.js");

let base;
beforeEach(() => {
  base = baseSimulada();
  consultaSimulada.mockReset().mockImplementation(base.responder);
  emailSimulado.mockReset().mockResolvedValue(true);
  preferenciaSimulada.mockReset().mockResolvedValue({ id: "pref-123" });
  vi.stubEnv("MP_ACCESS_TOKEN", "TEST-token");
});

const conEnvio = (cambios) =>
  pedidoValido({
    tipo_entrega: "envio",
    metodo_pago: "mercadopago",
    direccion_envio: "San Martín 123",
    localidad: "Tinogasta",
    provincia: "catamarca",
    codigo_postal: "5340",
    ...cambios,
  });

describe("Envío con costo por zona (etapa 2)", () => {
  it("en Tinogasta (CP 5340) cobra el costo local y lo suma al total", async () => {
    const respuesta = await request(app).post("/api/pedidos").send(conEnvio());
    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toMatchObject({ subtotal: "24000.00", costo_envio: "2000.00", total: "26000.00", envio_a_coordinar: false });
  });

  it("en el resto de Catamarca cobra el costo de la provincia", async () => {
    const respuesta = await request(app).post("/api/pedidos").send(conEnvio({ localidad: "Belén", codigo_postal: "4750" }));
    expect(respuesta.body).toMatchObject({ costo_envio: "5500.00", total: "29500.00" });
  });

  it("una zona sin costo cargado queda a coordinar y no suma nada", async () => {
    const respuesta = await request(app).post("/api/pedidos").send(conEnvio({ provincia: "salta", localidad: "Salta", codigo_postal: "4400" }));
    expect(respuesta.body).toMatchObject({ costo_envio: "0.00", total: "24000.00", envio_a_coordinar: true });
  });

  it("rechaza una provincia que no existe", async () => {
    const respuesta = await request(app).post("/api/pedidos").send(conEnvio({ provincia: "narnia" }));
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toMatch(/No hacemos envíos/);
  });

  it("lee el número del código postal nuevo o viejo", () => {
    expect(numeroPostal("K5340ABC")).toBe("5340");
    expect(numeroPostal("5340")).toBe("5340");
    expect(numeroPostal("")).toBeNull();
  });
});
