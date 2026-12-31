import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";
import { baseSimulada } from "../ayudas/pedidos.js";

const { consultaSimulada, emailSimulado } = vi.hoisted(() => ({ consultaSimulada: vi.fn(), emailSimulado: vi.fn() }));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));

vi.stubEnv("JWT_SECRET", "secreto-de-prueba-largo");
const { default: app } = await import("../../src/app.js");
const TOKEN = jwt.sign({ email: "admin@seanstore.com" }, "secreto-de-prueba-largo", { algorithm: "HS256", subject: "1" });

const pedido = (estado, tipo = "retiro") => ({ id: 42, codigo: "SS-0042", email: "lucia@ejemplo.com", nombre_cliente: "Lucía", total: "24000.00", estado, tipo_entrega: tipo, metodo_pago: "mercadopago" });

let base;
const usar = (p) => {
  base = baseSimulada({ pedido: p });
  consultaSimulada.mockReset().mockImplementation(base.responder);
};

beforeEach(() => {
  usar(pedido("pagado"));
  emailSimulado.mockReset().mockResolvedValue(true);
});

const patch = (estado, id = 42, extra = {}) =>
  request(app).patch(`/api/admin/pedidos/${id}/estado`).set("Authorization", `Bearer ${TOKEN}`).send({ estado, ...extra });

describe("panel · pedidos (RF36)", () => {
  it("sin sesión responde 401", async () => {
    expect((await request(app).get("/api/admin/pedidos")).status).toBe(401);
  });

  it("lista los pedidos y filtra por estado con un parámetro", async () => {
    consultaSimulada.mockResolvedValue({ rows: [{ codigo: "SS-0042" }] });
    const respuesta = await request(app).get("/api/admin/pedidos?estado=pagado").set("Authorization", `Bearer ${TOKEN}`);
    expect(respuesta.status).toBe(200);
    expect(consultaSimulada.mock.calls.at(-1)[1]).toEqual(["pagado", null, null]);
  });

  it("cada pedido trae cuánto se descontó (precio normal menos lo cobrado)", async () => {
    consultaSimulada.mockResolvedValue({ rows: [] });
    await request(app).get("/api/admin/pedidos").set("Authorization", `Bearer ${TOKEN}`);
    const [sql] = consultaSimulada.mock.calls.at(-1);
    expect(sql).toMatch(/SUM\(\(i\.precio_lista - i\.precio_unitario\) \* i\.cantidad\)[\s\S]*AS descuento/);
  });

  it("filtra por fecha de creación con desde y hasta", async () => {
    consultaSimulada.mockResolvedValue({ rows: [] });
    const respuesta = await request(app)
      .get("/api/admin/pedidos?desde=2026-12-01&hasta=2026-12-15")
      .set("Authorization", `Bearer ${TOKEN}`);
    expect(respuesta.status).toBe(200);
    const [sql, parametros] = consultaSimulada.mock.calls.at(-1);
    expect(parametros).toEqual([null, "2026-12-01", "2026-12-15"]);
    expect(sql).toMatch(/creado_en AT TIME ZONE 'America\/Argentina\/Buenos_Aires'/);
  });

  it("rechaza fechas mal escritas o al revés", async () => {
    const mal = await request(app).get("/api/admin/pedidos?desde=ayer").set("Authorization", `Bearer ${TOKEN}`);
    const alReves = await request(app).get("/api/admin/pedidos?desde=2026-12-15&hasta=2026-12-01").set("Authorization", `Bearer ${TOKEN}`);
    expect(mal.status).toBe(400);
    expect(alReves.status).toBe(400);
  });

  it("rechaza un estado inventado en el filtro", async () => {
    const respuesta = await request(app).get("/api/admin/pedidos?estado=robado").set("Authorization", `Bearer ${TOKEN}`);
    expect(respuesta.status).toBe(400);
  });

  it("pasa un pedido pagado a en producción y manda el email", async () => {
    const respuesta = await patch("en_produccion");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.estado).toBe("en_produccion");
    expect(emailSimulado.mock.calls[0][0].asunto).toBe("Tu pedido está en producción (SS-0042)");
  });

  it("no deja saltar a un estado que no corresponde", async () => {
    usar(pedido("pendiente_pago"));
    const respuesta = await patch("entregado");
    expect(respuesta.status).toBe(409);
  });

  it("no deja marcar como enviado un pedido para retirar", async () => {
    usar(pedido("listo", "retiro"));
    const respuesta = await patch("enviado");
    expect(respuesta.status).toBe(409);
  });

  it("al cancelar un pedido pagado devuelve el stock y guarda el motivo", async () => {
    const respuesta = await patch("cancelado", 42, { motivo: "  El cliente se arrepintió antes de producir  " });
    expect(respuesta.status).toBe(200);
    const devolucion = base.hechas.find((c) => c.sql.includes("UPDATE producto_variantes"));
    expect(devolucion.parametros).toEqual([42, -1, false]);
    const guardado = base.hechas.find((c) => c.sql.includes("UPDATE pedidos"));
    expect(guardado.parametros).toContain("El cliente se arrepintió antes de producir");
    expect(emailSimulado.mock.calls[0][0].html).toContain("El cliente se arrepintió antes de producir");
  });

  it("no deja cancelar sin un motivo", async () => {
    const sinMotivo = await patch("cancelado");
    const corto = await patch("cancelado", 42, { motivo: "no" });
    expect(sinMotivo.status).toBe(400);
    expect(corto.status).toBe(400);
    expect(base.hechas.some((c) => c.sql.includes("UPDATE pedidos"))).toBe(false);
  });

  it("el estado devuelto no se pone a mano desde el pedido", async () => {
    usar(pedido("entregado"));
    expect((await patch("devuelto")).status).toBe(409);
  });

  it("al marcar pagado un pedido pendiente descuenta el stock y manda la confirmación", async () => {
    usar(pedido("pendiente_pago"));
    await patch("pagado");
    const descuento = base.hechas.find((c) => c.sql.includes("UPDATE producto_variantes"));
    expect(descuento.parametros).toEqual([42, 1, false]);
    expect(emailSimulado.mock.calls[0][0].asunto).toBe("¡Recibimos tu pedido SS-0042!");
  });

  describe("pagar al retirar: se produce, se avisa que está listo y se cobra al retirar", () => {
    const enLocal = (estado) => ({ ...pedido(estado), metodo_pago: "en_local" });
    const pagar = (medio = "efectivo") =>
      request(app).post("/api/admin/pedidos/42/pago-manual").set("Authorization", `Bearer ${TOKEN}`).send({ medio });

    it("de «Paga al retirar» pasa a en producción sin descontar stock ni pasar por pagado", async () => {
      usar(enLocal("pendiente_pago"));
      expect((await patch("pagado")).status).toBe(409);
      usar(enLocal("pendiente_pago"));
      const respuesta = await patch("en_produccion");
      expect(respuesta.status).toBe(200);
      expect(base.hechas.some((c) => c.sql.includes("UPDATE producto_variantes"))).toBe(false);
      expect(emailSimulado.mock.calls[0][0].asunto).toBe("Tu pedido está en producción (SS-0042)");
    });

    it("el pago se registra recién cuando está listo, descuenta el stock y sigue siendo de pago en el local", async () => {
      usar(enLocal("en_produccion"));
      expect((await pagar()).status).toBe(409);
      usar(enLocal("listo"));
      const respuesta = await pagar();
      expect(respuesta.status).toBe(200);
      const guardado = base.hechas.find((c) => c.sql.includes("UPDATE pedidos"));
      expect(guardado.parametros).toEqual(["efectivo", 42, "en_local"]);
      expect(base.hechas.find((c) => c.sql.includes("UPDATE producto_variantes")).parametros).toEqual([42, 1, false]);
    });

    it("estando listo sin pagar solo se puede cancelar, y no devuelve stock", async () => {
      usar(enLocal("listo"));
      expect((await patch("entregado")).status).toBe(409);
      usar(enLocal("listo"));
      expect((await patch("cancelado", 42, { motivo: "No vino a retirarlo" })).status).toBe(200);
      expect(base.hechas.some((c) => c.sql.includes("UPDATE producto_variantes"))).toBe(false);
    });

    it("ya pagado pasa a entregado, y si se cancela devuelve el stock", async () => {
      usar(enLocal("pagado"));
      expect((await patch("en_produccion")).status).toBe(409);
      usar(enLocal("pagado"));
      expect((await patch("entregado")).status).toBe(200);
      usar(enLocal("pagado"));
      await patch("cancelado", 42, { motivo: "Se arrepintió en el local" });
      expect(base.hechas.find((c) => c.sql.includes("UPDATE producto_variantes")).parametros).toEqual([42, -1, false]);
    });
  });

  it("da 404 si el pedido no existe", async () => {
    usar(null);
    expect((await patch("listo")).status).toBe(404);
  });
});
