import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";

const { consultaSimulada, emailSimulado } = vi.hoisted(() => ({ consultaSimulada: vi.fn(), emailSimulado: vi.fn() }));
vi.mock("../../src/db/conexion.js", () => ({ consulta: consultaSimulada, transaccion: (trabajo) => trabajo(consultaSimulada) }));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));

vi.stubEnv("JWT_SECRET", "secreto-de-prueba-largo");
const { default: app } = await import("../../src/app.js");
const { MOTIVO_VENCIDO, cancelarVencidos } = await import("../../src/services/vencidos.js");
const { confirmarPago } = await import("../../src/services/pedidos.js");
const TOKEN = jwt.sign({ rol: "admin" }, "secreto-de-prueba-largo", { algorithm: "HS256" });

const hechas = () => consultaSimulada.mock.calls.map(([sql, parametros]) => ({ sql, parametros }));
const vencidas = () => hechas().filter((c) => c.sql.includes("INTERVAL '48 hours'"));

beforeEach(() => {
  consultaSimulada.mockReset().mockResolvedValue({ rows: [] });
  emailSimulado.mockReset().mockResolvedValue(true);
});

describe("Pedidos sin pagar que vencen a las 48 horas", () => {
  it("cancela solo los de Mercado Pago de la tienda, no los a medida ni los de pagar en el local", async () => {
    await cancelarVencidos();
    const [{ sql, parametros }] = vencidas();
    expect(sql).toMatch(/estado = 'pendiente_pago'/);
    expect(sql).toMatch(/metodo_pago = 'mercadopago'/);
    expect(sql).toMatch(/origen <> 'a_medida'/);
    expect(parametros).toEqual([MOTIVO_VENCIDO]);
  });

  it("se revisa al abrir Pedidos, el detalle de un pedido y el Balance", async () => {
    const autorizado = (url) => request(app).get(url).set("Authorization", `Bearer ${TOKEN}`);
    await autorizado("/api/admin/pedidos");
    await autorizado("/api/admin/pedidos/42");
    await autorizado("/api/admin/balance?desde=2026-12-01&hasta=2026-12-30");
    expect(vencidas()).toHaveLength(3);
  });

  it("si falla la revisión, la lista de pedidos igual se muestra", async () => {
    consultaSimulada.mockImplementation(async (sql) => {
      if (sql.includes("INTERVAL '48 hours'")) throw new Error("se cortó la base");
      return { rows: [] };
    });
    const respuesta = await request(app).get("/api/admin/pedidos").set("Authorization", `Bearer ${TOKEN}`);
    expect(respuesta.status).toBe(200);
  });

  it("un pago aprobado que llega tarde reabre el pedido que se había cancelado solo", async () => {
    const pedido = { id: 42, codigo: "SS-0042", estado: "cancelado", motivo_cancelacion: MOTIVO_VENCIDO, metodo_pago: "mercadopago", total: "1000.00", email: "a@a.com" };
    consultaSimulada.mockImplementation(async (sql, parametros = []) => {
      if (sql.includes("FROM pedidos WHERE codigo")) return { rows: [pedido] };
      if (sql.includes("UPDATE pedidos")) return { rows: [{ ...pedido, estado: "pagado", mp_pago_id: parametros[0] }] };
      return { rows: [] };
    });
    const resultado = await confirmarPago("SS-0042", { id: 99, status: "approved", transaction_amount: 1000 });
    expect(resultado.pedido.estado).toBe("pagado");
  });

  it("un pedido que cancelaste vos a mano no se reabre solo", async () => {
    const pedido = { id: 42, codigo: "SS-0042", estado: "cancelado", motivo_cancelacion: "Sin stock", metodo_pago: "mercadopago", total: "1000.00" };
    consultaSimulada.mockImplementation(async (sql) => (sql.includes("FROM pedidos WHERE codigo") ? { rows: [pedido] } : { rows: [] }));
    expect(await confirmarPago("SS-0042", { id: 99, status: "approved", transaction_amount: 1000 })).toBeNull();
  });
});
