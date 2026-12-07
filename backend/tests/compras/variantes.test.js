import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";

const { consultaSimulada } = vi.hoisted(() => ({ consultaSimulada: vi.fn() }));
vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));

vi.stubEnv("JWT_SECRET", "secreto-de-prueba-largo");
const { default: app } = await import("../../src/app.js");
const { validarVariantes } = await import("../../src/controllers/admin.variantes.controller.js");
const TOKEN = jwt.sign({ email: "a@a.com" }, "secreto-de-prueba-largo", { algorithm: "HS256", subject: "1" });

const remera = { id: 5, colores: ["Blanco", "Negro"], talles: ["S", "M"] };

beforeEach(() => {
  consultaSimulada.mockReset().mockImplementation(async (sql) => {
    if (sql.includes("FROM productos")) return { rows: [remera] };
    if (sql.includes("RETURNING stock")) return { rows: [{ stock: 7 }] };
    if (sql.includes("FROM producto_variantes")) return { rows: [{ color: "Negro", talle: "M", stock: 7 }] };
    return { rows: [] };
  });
});

describe("panel · stock por color y talle (etapa 2)", () => {
  it("sin sesión responde 401", async () => {
    expect((await request(app).get("/api/admin/productos/5/variantes")).status).toBe(401);
  });

  it("devuelve la grilla con colores, talles y total", async () => {
    const respuesta = await request(app).get("/api/admin/productos/5/variantes").set("Authorization", `Bearer ${TOKEN}`);
    expect(respuesta.body).toEqual({ colores: ["Blanco", "Negro"], talles: ["S", "M"], stock: 7, variantes: [{ color: "Negro", talle: "M", stock: 7 }] });
  });

  it("guarda la grilla y actualiza el stock total del producto", async () => {
    const respuesta = await request(app)
      .put("/api/admin/productos/5/variantes")
      .set("Authorization", `Bearer ${TOKEN}`)
      .send({ variantes: [{ color: "Negro", talle: "M", stock: 7 }, { color: "Blanco", talle: "S", stock: 0 }] });
    expect(respuesta.status).toBe(200);
    const inserciones = consultaSimulada.mock.calls.filter(([sql]) => sql.includes("INSERT INTO producto_variantes"));
    expect(inserciones.map(([, p]) => p)).toEqual([[5, "Negro", "M", 7], [5, "Blanco", "S", 0]]);
    expect(consultaSimulada.mock.calls.some(([sql]) => sql.includes("RETURNING stock"))).toBe(true);
  });

  it.each([
    [[{ color: "Verde", talle: "M", stock: 1 }], "El color «Verde» no está cargado en el producto."],
    [[{ color: "Negro", talle: "XL", stock: 1 }], "El talle «XL» no está cargado en el producto."],
    [[{ color: "Negro", talle: "M", stock: -1 }], "El stock de Negro M tiene que ser un número entero de 0 en adelante."],
    [[{ color: "Negro", talle: "M", stock: 1 }, { color: "Negro", talle: "M", stock: 2 }], "Negro M está repetido."],
    ["nada", "Mandá la lista de colores y talles con su stock."],
  ])("rechaza %j", (variantes, mensaje) => {
    expect(validarVariantes(variantes, remera)).toBe(mensaje);
  });

  it("sin talles en el producto, la variante va sin talle", () => {
    expect(validarVariantes([{ color: "Negro", stock: 3 }], { colores: ["Negro"], talles: [] })).toBeNull();
    expect(validarVariantes([{ color: "Negro", talle: "M", stock: 3 }], { colores: ["Negro"], talles: [] })).toBe("El talle «M» no está cargado en el producto.");
  });

  it("no guarda nada si la grilla es inválida", async () => {
    const respuesta = await request(app)
      .put("/api/admin/productos/5/variantes")
      .set("Authorization", `Bearer ${TOKEN}`)
      .send({ variantes: [{ color: "Verde", talle: "M", stock: 1 }] });
    expect(respuesta.status).toBe(400);
    expect(consultaSimulada.mock.calls.some(([sql]) => sql.includes("DELETE"))).toBe(false);
  });
});
