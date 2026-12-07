import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { FALSA, PNG, WEBP } from "../ayudas/imagenes.js";

const { subirSimulado } = vi.hoisted(() => ({ subirSimulado: vi.fn() }));

vi.mock("../../src/db/conexion.js", () => ({ consulta: vi.fn(), transaccion: vi.fn() }));
vi.mock("../../src/services/almacenamiento.js", async (original) => ({
  ...(await original()),
  almacenamientoConfigurado: () => process.env.BLOB_READ_WRITE_TOKEN !== "",
  subirFoto: subirSimulado,
}));

const { default: app } = await import("../../src/app.js");

beforeEach(() => {
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "token");
  subirSimulado.mockReset().mockResolvedValue("https://x.public.blob.vercel-storage.com/disenos/foto-1.png");
});

describe("POST /api/disenos (RF06)", () => {
  it("sube un PNG a la carpeta disenos y devuelve la URL", async () => {
    const respuesta = await request(app).post("/api/disenos").attach("diseno", PNG, "mi-diseno.png");
    expect(respuesta.status).toBe(201);
    expect(respuesta.body.url).toContain("/disenos/");
    expect(subirSimulado).toHaveBeenCalledWith("disenos", expect.any(Buffer), "image/png");
  });

  it("rechaza archivos que no son PNG ni JPG, aunque el nombre diga .png", async () => {
    expect((await request(app).post("/api/disenos").attach("diseno", FALSA, "x.png")).status).toBe(400);
    expect((await request(app).post("/api/disenos").attach("diseno", WEBP, "x.webp")).status).toBe(400);
  });

  it("rechaza archivos de más de 4 MB con 413", async () => {
    const grande = Buffer.concat([PNG, Buffer.alloc(4 * 1024 * 1024)]);
    const respuesta = await request(app).post("/api/disenos").attach("diseno", grande, "grande.png");
    expect(respuesta.status).toBe(413);
  });

  it("responde 503 si el almacenamiento no está configurado", async () => {
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    const respuesta = await request(app).post("/api/disenos").attach("diseno", PNG, "mi-diseno.png");
    expect(respuesta.status).toBe(503);
  });
});
