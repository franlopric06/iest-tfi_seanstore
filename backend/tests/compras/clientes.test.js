import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

const { consultaSimulada } = vi.hoisted(() => ({ consultaSimulada: vi.fn() }));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));

const { default: app } = await import("../../src/app.js");

const SECRETO = "secreto-de-prueba";
const tokenAdmin = () => jwt.sign({ rol: "admin" }, SECRETO, { algorithm: "HS256", expiresIn: "1h" });

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", SECRETO);
  consultaSimulada.mockReset().mockResolvedValue({ rows: [] });
});

describe("Clientes del panel", () => {
  it("cuenta los pedidos de la cuenta y también los hechos sin sesión con el mismo email", async () => {
    const respuesta = await request(app).get("/api/admin/clientes").set("Authorization", `Bearer ${tokenAdmin()}`);
    expect(respuesta.status).toBe(200);
    const [sql] = consultaSimulada.mock.calls.at(-1);
    expect(sql).toMatch(/p\.usuario_id = u\.id/);
    expect(sql).toMatch(/p\.usuario_id IS NULL AND LOWER\(p\.email\) = LOWER\(u\.email\)/);
  });
});
