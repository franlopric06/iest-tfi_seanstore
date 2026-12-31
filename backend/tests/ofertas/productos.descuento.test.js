import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";

const { consultaSimulada } = vi.hoisted(() => ({ consultaSimulada: vi.fn() }));
vi.mock("../../src/db/conexion.js", () => ({ consulta: consultaSimulada, transaccion: (trabajo) => trabajo(consultaSimulada) }));

vi.stubEnv("JWT_SECRET", "secreto-de-prueba-largo");
const { default: app } = await import("../../src/app.js");
const TOKEN = jwt.sign({ rol: "admin" }, "secreto-de-prueba-largo", { algorithm: "HS256" });

const base = { nombre: "Taza", categoria_id: 1, precio: 12000, stock: 5, descripcion: "", talles: [], colores: ["Blanco"], destacado: false };
const llamada = (texto) => consultaSimulada.mock.calls.find(([sql]) => sql.includes(texto));

beforeEach(() => {
  consultaSimulada.mockReset().mockImplementation(async (sql) => {
    if (sql.includes("FROM categorias WHERE id")) return { rows: [{ id: 1 }] };
    if (sql.includes("UPDATE productos") || sql.includes("INSERT INTO productos")) return { rows: [{ id: 3 }] };
    return { rows: [] };
  });
});

describe("Descuento al editar un producto", () => {
  const editar = (cuerpo) => request(app).patch("/api/admin/productos/3").set("Authorization", `Bearer ${TOKEN}`).send(cuerpo);

  it("guarda el precio normal aparte y cobra el precio con descuento", async () => {
    const respuesta = await editar({ ...base, descuento: 20, descuento_hasta: "2027-01-06" });
    expect(respuesta.status).toBe(200);
    const [, parametros] = llamada("UPDATE productos");
    // $3 = lo que se cobra, $11 = precio normal, $12 = porcentaje, $13 = hasta.
    expect(parametros[2]).toBe(9600);
    expect(parametros.slice(10)).toEqual([12000, 20, "2027-01-06"]);
  });

  it("sin descuento, el precio normal es el que se cobra y se borra el anterior", async () => {
    await editar({ ...base, descuento: 0, descuento_hasta: null });
    const [, parametros] = llamada("UPDATE productos");
    expect(parametros[2]).toBe(12000);
    expect(parametros.slice(10)).toEqual([null, 0, null]);
  });

  it("sigue aceptando el formulario viejo sin los campos de descuento", async () => {
    expect((await editar(base)).status).toBe(200);
  });

  it("rechaza un descuento fuera de rango", async () => {
    expect((await editar({ ...base, descuento: 95 })).status).toBe(400);
  });

  it("al crear un producto con descuento también lo guarda", async () => {
    const respuesta = await request(app).post("/api/admin/productos").set("Authorization", `Bearer ${TOKEN}`).send({ ...base, descuento: 10 });
    expect(respuesta.status).toBe(201);
    const [, parametros] = llamada("INSERT INTO productos");
    expect(parametros[4]).toBe(10800);
    expect(parametros.slice(12)).toEqual([12000, 10, null]);
  });

  it("la edición rápida de precio respeta el descuento que tenga", async () => {
    await request(app).patch("/api/admin/productos/3/edicion-rapida").set("Authorization", `Bearer ${TOKEN}`).send({ precio: 15000, stock: 2, destacado: true });
    const [sql] = llamada("UPDATE productos");
    expect(sql).toMatch(/precio_anterior = CASE WHEN descuento > 0/);
  });
});

describe("Catálogo y descuentos vencidos", () => {
  it("filtra los productos con descuento", async () => {
    await request(app).get("/api/productos?descuento=1");
    const [sql] = llamada("FROM productos p");
    expect(sql).toMatch(/p\.descuento > 0/);
  });

  it("antes de mostrar el catálogo devuelve al precio normal los descuentos vencidos", async () => {
    await request(app).get("/api/productos");
    const [sql] = llamada("precio = precio_anterior");
    expect(sql).toMatch(/descuento_hasta </);
    expect(sql).toMatch(/America\/Argentina\/Buenos_Aires/);
  });
});
