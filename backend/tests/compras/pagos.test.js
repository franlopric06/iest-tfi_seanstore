import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { baseSimulada } from "../ayudas/pedidos.js";

const { consultaSimulada, emailSimulado, crearPagoSimulado, obtenerPagoSimulado } = vi.hoisted(() => ({
  consultaSimulada: vi.fn(),
  emailSimulado: vi.fn(),
  crearPagoSimulado: vi.fn(),
  obtenerPagoSimulado: vi.fn(),
}));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));
vi.mock("../../src/services/mercadopago.js", async (original) => ({
  ...(await original()),
  crearPago: crearPagoSimulado,
  obtenerPago: obtenerPagoSimulado,
}));

const { default: app } = await import("../../src/app.js");

const pendiente = { id: 42, codigo: "SS-0042", email: "lucia@ejemplo.com", nombre_cliente: "Lucía", total: "24000.00", estado: "pendiente_pago", metodo_pago: "mercadopago", tipo_entrega: "retiro" };
const formulario = { token: "tok", payment_method_id: "visa", installments: 1 };

let base;
const usarPedido = (pedido) => {
  base = baseSimulada({ pedido });
  consultaSimulada.mockReset().mockImplementation(base.responder);
};
const descontoStock = () => base.hechas.some((consulta) => consulta.sql.includes("UPDATE productos"));

beforeEach(() => {
  usarPedido(pendiente);
  emailSimulado.mockReset().mockResolvedValue(true);
  crearPagoSimulado.mockReset();
  obtenerPagoSimulado.mockReset();
  vi.stubEnv("MP_WEBHOOK_SECRET", "");
});

describe("POST /api/pagos/procesar (RF14)", () => {
  it("cobra el total de la base y confirma el pedido si el pago se aprueba", async () => {
    crearPagoSimulado.mockResolvedValue({ id: 999, status: "approved", transaction_amount: 24000 });
    const respuesta = await request(app)
      .post("/api/pagos/procesar")
      .send({ codigo: "SS-0042", email: "lucia@ejemplo.com", formulario });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.estado).toBe("approved");
    expect(crearPagoSimulado.mock.calls[0][0].total).toBe("24000.00");
    expect(descontoStock()).toBe(true);
    expect(emailSimulado).toHaveBeenCalledTimes(1);
  });

  it("no confirma si el pago queda rechazado", async () => {
    crearPagoSimulado.mockResolvedValue({ id: 999, status: "rejected", transaction_amount: 24000 });
    const respuesta = await request(app)
      .post("/api/pagos/procesar")
      .send({ codigo: "SS-0042", email: "lucia@ejemplo.com", formulario });
    expect(respuesta.body.mensaje).toContain("rechazado");
    expect(descontoStock()).toBe(false);
  });

  it("no confirma si el monto aprobado no coincide con el total", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    crearPagoSimulado.mockResolvedValue({ id: 999, status: "approved", transaction_amount: 1 });
    await request(app).post("/api/pagos/procesar").send({ codigo: "SS-0042", email: "lucia@ejemplo.com", formulario });
    expect(descontoStock()).toBe(false);
  });

  it("responde 409 si el pedido ya está pagado", async () => {
    usarPedido({ ...pendiente, estado: "pagado" });
    const respuesta = await request(app)
      .post("/api/pagos/procesar")
      .send({ codigo: "SS-0042", email: "lucia@ejemplo.com", formulario });
    expect(respuesta.status).toBe(409);
    expect(crearPagoSimulado).not.toHaveBeenCalled();
  });

  it("responde 400 si falta el token de la tarjeta", async () => {
    const respuesta = await request(app).post("/api/pagos/procesar").send({ codigo: "SS-0042", email: "lucia@ejemplo.com", formulario: {} });
    expect(respuesta.status).toBe(400);
  });
});

describe("POST /api/pagos/webhook (RNF06)", () => {
  it("consulta el pago a Mercado Pago y confirma el pedido de external_reference", async () => {
    obtenerPagoSimulado.mockResolvedValue({ id: 999, status: "approved", transaction_amount: 24000, external_reference: "SS-0042" });
    const respuesta = await request(app).post("/api/pagos/webhook?type=payment&data.id=999").send({});
    expect(respuesta.status).toBe(200);
    expect(obtenerPagoSimulado).toHaveBeenCalledWith("999");
    expect(descontoStock()).toBe(true);
  });

  it("si el aviso llega dos veces, la segunda no descuenta stock", async () => {
    usarPedido({ ...pendiente, estado: "pagado" });
    obtenerPagoSimulado.mockResolvedValue({ id: 999, status: "approved", transaction_amount: 24000, external_reference: "SS-0042" });
    await request(app).post("/api/pagos/webhook?type=payment&data.id=999").send({});
    expect(descontoStock()).toBe(false);
    expect(emailSimulado).not.toHaveBeenCalled();
  });

  it("con MP_WEBHOOK_SECRET rechaza un aviso sin firma válida", async () => {
    vi.stubEnv("MP_WEBHOOK_SECRET", "secreto");
    const respuesta = await request(app)
      .post("/api/pagos/webhook?type=payment&data.id=999")
      .set("x-signature", "ts=1,v1=abc")
      .send({});
    expect(respuesta.status).toBe(401);
    expect(obtenerPagoSimulado).not.toHaveBeenCalled();
  });

  it("con MP_WEBHOOK_SECRET acepta un aviso bien firmado", async () => {
    vi.stubEnv("MP_WEBHOOK_SECRET", "secreto");
    const v1 = createHmac("sha256", "secreto").update("id:999;request-id:req-1;ts:1700;").digest("hex");
    obtenerPagoSimulado.mockResolvedValue({ id: 999, status: "pending", external_reference: "SS-0042" });
    const respuesta = await request(app)
      .post("/api/pagos/webhook?type=payment&data.id=999")
      .set("x-signature", `ts=1700,v1=${v1}`)
      .set("x-request-id", "req-1")
      .send({});
    expect(respuesta.status).toBe(200);
    expect(descontoStock()).toBe(false);
  });

  it("ignora avisos que no son de pagos", async () => {
    const respuesta = await request(app).post("/api/pagos/webhook?type=merchant_order&data.id=5").send({});
    expect(respuesta.status).toBe(200);
    expect(obtenerPagoSimulado).not.toHaveBeenCalled();
  });
});
