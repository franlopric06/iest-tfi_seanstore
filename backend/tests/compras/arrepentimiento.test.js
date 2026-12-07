import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const { consultaSimulada, emailSimulado } = vi.hoisted(() => ({ consultaSimulada: vi.fn(), emailSimulado: vi.fn() }));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));

const { default: app } = await import("../../src/app.js");

beforeEach(() => {
  emailSimulado.mockReset().mockResolvedValue(true);
  consultaSimulada.mockReset().mockImplementation(async (sql, parametros) => {
    if (sql.includes("nextval")) return { rows: [{ id: "7" }] };
    const [id, codigo, pedido_codigo, nombre, email, motivo] = parametros;
    return { rows: [{ id, codigo, pedido_codigo, nombre, email, motivo }] };
  });
});

describe("POST /api/arrepentimiento (RF33)", () => {
  it("devuelve el código de trámite ARR-0007 y lo manda por email", async () => {
    const respuesta = await request(app)
      .post("/api/arrepentimiento")
      .send({ pedido_codigo: "ss-0042", nombre: "Lucía", email: "lucia@ejemplo.com" });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.codigo).toBe("ARR-0007");
    expect(consultaSimulada.mock.calls[1][1][2]).toBe("SS-0042");
    expect(emailSimulado.mock.calls[0][0].asunto).toBe("Recibimos tu pedido de arrepentimiento ARR-0007");
  });

  it("pide un código de pedido válido", async () => {
    const respuesta = await request(app)
      .post("/api/arrepentimiento")
      .send({ pedido_codigo: "42", nombre: "Lucía", email: "lucia@ejemplo.com" });
    expect(respuesta.status).toBe(400);
  });
});
