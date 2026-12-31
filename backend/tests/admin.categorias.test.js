import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";

const { consultaSimulada } = vi.hoisted(() => ({ consultaSimulada: vi.fn() }));
vi.mock("../src/db/conexion.js", () => ({ consulta: consultaSimulada, transaccion: (trabajo) => trabajo(consultaSimulada) }));

vi.stubEnv("JWT_SECRET", "secreto-de-prueba-largo");
const { default: app } = await import("../src/app.js");
const TOKEN = jwt.sign({ rol: "admin" }, "secreto-de-prueba-largo", { algorithm: "HS256" });

const existentes = [
  { id: 1, nombre: "Tazas y termos", slug: "tazas-termos", orden: 1 },
  { id: 4, nombre: "Accesorios", slug: "accesorios", orden: 4 },
];

beforeEach(() => {
  consultaSimulada.mockReset().mockImplementation(async (sql, parametros = []) => {
    if (sql.includes("FROM categorias")) return { rows: existentes };
    if (sql.includes("INSERT INTO categorias")) return { rows: [{ id: 5, nombre: parametros[0], slug: parametros[1], orden: parametros[2] }] };
    return { rows: [] };
  });
});

const crear = (cuerpo, token = TOKEN) =>
  request(app).post("/api/admin/categorias").set("Authorization", `Bearer ${token}`).send(cuerpo);

describe("POST /api/admin/categorias", () => {
  it("crea la categoría con su slug y al final del orden", async () => {
    const respuesta = await crear({ nombre: "  Cuadros y decoración  " });
    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toEqual({ id: 5, nombre: "Cuadros y decoración", slug: "cuadros-y-decoracion", orden: 5 });
  });

  it("no deja repetir un nombre (sin importar mayúsculas)", async () => {
    const respuesta = await crear({ nombre: "accesorios" });
    expect(respuesta.status).toBe(409);
    expect(consultaSimulada.mock.calls.some(([sql]) => sql.includes("INSERT"))).toBe(false);
  });

  it("pide un nombre de 2 a 50 letras", async () => {
    expect((await crear({ nombre: "x" })).status).toBe(400);
    expect((await crear({ nombre: "a".repeat(51) })).status).toBe(400);
    expect((await crear({})).status).toBe(400);
  });

  it("sin sesión del panel responde 401", async () => {
    expect((await request(app).post("/api/admin/categorias").send({ nombre: "Gorras" })).status).toBe(401);
  });
});
