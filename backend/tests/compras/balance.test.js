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

// Responde según la consulta y el rango de fechas que recibe.
const responder = async (sql, parametros = []) => {
  const anterior = parametros[0] === "2026-11-01";
  if (sql.includes("estado = 'pendiente_pago'")) return { rows: [{ pedidos: 1, importe: "5000.00" }] };
  if (sql.includes("COUNT(*)::int AS pedidos,\n         COALESCE(SUM(p.total)")) {
    return { rows: [{ pedidos: anterior ? 2 : 3, ingresos: anterior ? "20000.00" : "30000.00", envios: "0", unidades: 3, descuentos: "4500.00" }] };
  }
  if (sql.includes("AS dia")) {
    return { rows: [{ dia: anterior ? "2026-11-10" : "2026-12-10", pedidos: 1, ingresos: anterior ? "20000.00" : "30000.00" }] };
  }
  return { rows: [] };
};

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", SECRETO);
  consultaSimulada.mockReset().mockImplementation(responder);
});

describe("Balance con el período anterior", () => {
  it("devuelve las ventas del período anterior de la misma cantidad de días", async () => {
    const respuesta = await request(app)
      .get("/api/admin/balance?desde=2026-12-01&hasta=2026-12-30")
      .set("Authorization", `Bearer ${tokenAdmin()}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.ingresos).toBe(30000);
    // Lo que se dejó de cobrar por descuentos en esas fechas.
    expect(respuesta.body.descuentos).toBe(4500);
    expect(respuesta.body.anterior).toEqual({
      desde: "2026-11-01",
      hasta: "2026-11-30",
      pedidos: 2,
      ingresos: 20000,
      por_dia: [{ dia: "2026-11-10", pedidos: 1, ingresos: 20000 }],
    });
  });

  it("con un solo día compara contra el día anterior", async () => {
    const respuesta = await request(app)
      .get("/api/admin/balance?desde=2026-12-01&hasta=2026-12-01")
      .set("Authorization", `Bearer ${tokenAdmin()}`);
    expect(respuesta.body.anterior).toMatchObject({ desde: "2026-11-30", hasta: "2026-11-30" });
  });
});
