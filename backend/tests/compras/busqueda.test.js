import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const { consultaSimulada } = vi.hoisted(() => ({ consultaSimulada: vi.fn() }));
// La revisión de descuentos vencidos tiene sus propias pruebas.
vi.mock("../../src/services/descuentos.js", () => ({ vencerDescuentos: vi.fn() }));
vi.mock("../../src/db/conexion.js", () => ({ consulta: consultaSimulada }));
const { default: app } = await import("../../src/app.js");

beforeEach(() => consultaSimulada.mockReset().mockResolvedValue({ rows: [] }));

describe("GET /api/productos con buscador y orden (RF03)", () => {
  it("busca sin tildes ni mayúsculas, con el texto como parámetro", async () => {
    await request(app).get("/api/productos?buscar=Cerámica");
    const [sql, parametros] = consultaSimulada.mock.calls[0];
    expect(parametros).toEqual(["%ceramica%"]);
    expect(sql).toContain("translate(lower(p.nombre)");
    expect(sql).not.toContain("ceramica");
  });

  it("escapa los comodines % y _ de la búsqueda", async () => {
    await request(app).get("/api/productos?buscar=50%25_off");
    expect(consultaSimulada.mock.calls[0][1]).toEqual(["%50\\%\\_off%"]);
  });

  it("ordena por precio de menor a mayor", async () => {
    await request(app).get("/api/productos?orden=precio_asc");
    expect(consultaSimulada.mock.calls[0][0]).toContain("ORDER BY p.precio ASC");
  });

  it("ignora un orden inventado y usa el de siempre", async () => {
    await request(app).get("/api/productos?orden=DROP TABLE");
    const sql = consultaSimulada.mock.calls[0][0];
    expect(sql).toContain("ORDER BY c.orden, p.nombre");
    expect(sql).not.toContain("DROP");
  });

  it("combina categoría y búsqueda con dos parámetros", async () => {
    await request(app).get("/api/productos?categoria=tazas-termos&buscar=negra");
    expect(consultaSimulada.mock.calls[0][1]).toEqual(["tazas-termos", "%negra%"]);
  });
});
