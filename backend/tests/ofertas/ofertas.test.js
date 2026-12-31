import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";

const { consultaSimulada } = vi.hoisted(() => ({ consultaSimulada: vi.fn() }));
vi.mock("../../src/db/conexion.js", () => ({ consulta: consultaSimulada, transaccion: (trabajo) => trabajo(consultaSimulada) }));

vi.stubEnv("JWT_SECRET", "secreto-de-prueba-largo");
const { default: app } = await import("../../src/app.js");
const TOKEN = jwt.sign({ rol: "admin" }, "secreto-de-prueba-largo", { algorithm: "HS256" });

let seccion;
const producto = { id: 3, nombre: "Taza", slug: "taza", precio: "9600.00", precio_anterior: "12000.00", descuento: 20 };

beforeEach(() => {
  seccion = { titulo: "Ofertas por el Día de Reyes", bajada: "Hasta el 6 de enero", visible: true };
  consultaSimulada.mockReset().mockImplementation(async (sql, parametros = []) => {
    if (sql.includes("FROM seccion_ofertas s")) return { rows: [seccion] };
    if (sql.includes("JOIN seccion_ofertas_productos")) return { rows: [producto] };
    if (sql.includes("SELECT id FROM productos WHERE id = ANY")) return { rows: parametros[0].filter((id) => id !== 99).map((id) => ({ id })) };
    return { rows: [] };
  });
});

const admin = (metodo, cuerpo) => request(app)[metodo]("/api/admin/ofertas").set("Authorization", `Bearer ${TOKEN}`).send(cuerpo);
const guardado = () => consultaSimulada.mock.calls.filter(([sql]) => sql.includes("INSERT INTO seccion_ofertas_productos"));

describe("Sección de ofertas en la tienda", () => {
  it("visible y con productos: devuelve título, texto y productos", async () => {
    const respuesta = await request(app).get("/api/ofertas");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({ visible: true, titulo: "Ofertas por el Día de Reyes", bajada: "Hasta el 6 de enero" });
    expect(respuesta.body.productos).toEqual([producto]);
  });

  it("oculta: no manda nada para mostrar", async () => {
    seccion.visible = false;
    const respuesta = await request(app).get("/api/ofertas");
    expect(respuesta.body).toEqual({ visible: false });
  });
});

describe("Sección de ofertas en el panel", () => {
  it("devuelve lo cargado, aunque esté oculta", async () => {
    seccion.visible = false;
    const respuesta = await admin("get");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({ visible: false, titulo: "Ofertas por el Día de Reyes", productos: [producto] });
  });

  it("guarda título, texto, si se ve y los productos en orden", async () => {
    const respuesta = await admin("put", { titulo: "  Novedades  ", bajada: "", visible: true, productos: [5, 3] });
    expect(respuesta.status).toBe(200);
    const actualizar = consultaSimulada.mock.calls.find(([sql]) => sql.includes("UPDATE seccion_ofertas"));
    expect(actualizar[1]).toEqual(["Novedades", null, true]);
    expect(guardado().map(([, parametros]) => parametros)).toEqual([[5, 1], [3, 2]]);
  });

  it("no deja guardar sin título, con productos repetidos o que no existen", async () => {
    expect((await admin("put", { titulo: "", bajada: "", visible: true, productos: [] })).status).toBe(400);
    expect((await admin("put", { titulo: "Ofertas", bajada: "", visible: true, productos: [3, 3] })).status).toBe(400);
    expect((await admin("put", { titulo: "Ofertas", bajada: "", visible: true, productos: [3, 99] })).status).toBe(400);
    expect(guardado()).toHaveLength(0);
  });

  it("sin sesión del panel no deja entrar", async () => {
    expect((await request(app).get("/api/admin/ofertas")).status).toBe(401);
  });
});
