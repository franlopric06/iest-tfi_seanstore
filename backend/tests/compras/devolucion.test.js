import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";

const { consultaSimulada, emailSimulado } = vi.hoisted(() => ({ consultaSimulada: vi.fn(), emailSimulado: vi.fn() }));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));

vi.stubEnv("JWT_SECRET", "secreto-de-prueba-largo");
const { default: app } = await import("../../src/app.js");
const TOKEN = jwt.sign({ email: "admin@seanstore.com" }, "secreto-de-prueba-largo", { algorithm: "HS256", subject: "1" });

let hechas;
// Base chiquita: un trámite ARR-0007 del pedido SS-0042 en el estado que se pida.
const usar = ({ estadoPedido, estadoTramite = "pendiente" }) => {
  hechas = [];
  const tramite = { id: 7, codigo: "ARR-0007", pedido_codigo: "SS-0042", nombre: "Lucía", email: "lucia@ejemplo.com", motivo: "No me gustó", estado: estadoTramite };
  const pedido = estadoPedido && { id: 42, codigo: "SS-0042", email: "lucia@ejemplo.com", nombre_cliente: "Lucía", estado: estadoPedido, tipo_entrega: "retiro" };
  consultaSimulada.mockReset().mockImplementation(async (sql, parametros = []) => {
    hechas.push({ sql, parametros });
    if (sql.includes("FROM arrepentimientos WHERE id")) return { rows: [tramite] };
    if (sql.includes("UPDATE arrepentimientos")) return { rows: [{ ...tramite, estado: parametros[0] }] };
    if (sql.includes("FROM pedidos WHERE codigo")) return { rows: pedido ? [pedido] : [] };
    if (sql.includes("UPDATE pedidos")) return { rows: [{ ...pedido, estado: parametros[0], motivo_cancelacion: parametros[1] }] };
    return { rows: [] };
  });
};

const resolver = (estado) =>
  request(app).patch("/api/admin/arrepentimientos/7/estado").set("Authorization", `Bearer ${TOKEN}`).send({ estado });
const movimientoStock = () => hechas.find((c) => c.sql.includes("UPDATE producto_variantes"));
const cambioPedido = () => hechas.find((c) => c.sql.includes("UPDATE pedidos"));

beforeEach(() => emailSimulado.mockReset().mockResolvedValue(true));

describe("Aceptar un arrepentimiento", () => {
  it("con el pedido entregado lo pasa a Devuelto, vuelve el stock sin diseño propio y avisa al cliente", async () => {
    usar({ estadoPedido: "entregado" });
    const respuesta = await resolver("aceptado");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({ estado: "aceptado", pedido_estado: "devuelto" });
    expect(cambioPedido().parametros[0]).toBe("devuelto");
    expect(cambioPedido().parametros[1]).toBe("Arrepentimiento ARR-0007: No me gustó");
    // true: solo vuelve el stock de lo que no lleva el diseño del cliente.
    expect(movimientoStock().parametros).toEqual([42, -1, true]);
    expect(emailSimulado.mock.calls[0][0].asunto).toContain("devolución");
  });

  it("con el pedido pagado (todavía sin entregar) lo cancela y vuelve todo el stock", async () => {
    usar({ estadoPedido: "pagado" });
    const respuesta = await resolver("aceptado");
    expect(respuesta.body.pedido_estado).toBe("cancelado");
    expect(movimientoStock().parametros).toEqual([42, -1, false]);
  });

  it("si el pedido ya estaba cancelado no lo toca", async () => {
    usar({ estadoPedido: "cancelado" });
    const respuesta = await resolver("aceptado");
    expect(respuesta.status).toBe(200);
    expect(cambioPedido()).toBeUndefined();
    expect(emailSimulado).not.toHaveBeenCalled();
  });

  it("rechazarlo no cambia el pedido", async () => {
    usar({ estadoPedido: "entregado" });
    await resolver("rechazado");
    expect(cambioPedido()).toBeUndefined();
    expect(movimientoStock()).toBeUndefined();
  });

  it("un trámite ya aceptado no devuelve el stock dos veces", async () => {
    usar({ estadoPedido: "devuelto", estadoTramite: "aceptado" });
    await resolver("aceptado");
    expect(movimientoStock()).toBeUndefined();
  });
});
