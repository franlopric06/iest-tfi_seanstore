import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { baseSimulada, pedidoValido } from "../ayudas/pedidos.js";

const { consultaSimulada, emailSimulado, preferenciaSimulada } = vi.hoisted(() => ({
  consultaSimulada: vi.fn(),
  emailSimulado: vi.fn(),
  preferenciaSimulada: vi.fn(),
}));

// La revisión de descuentos vencidos tiene sus propias pruebas.
vi.mock("../../src/services/descuentos.js", () => ({ vencerDescuentos: vi.fn() }));
vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));
vi.mock("../../src/services/mercadopago.js", async (original) => ({
  ...(await original()),
  crearPreferencia: preferenciaSimulada,
}));

const { default: app } = await import("../../src/app.js");

let base;
beforeEach(() => {
  base = baseSimulada();
  consultaSimulada.mockReset().mockImplementation(base.responder);
  emailSimulado.mockReset().mockResolvedValue(true);
  preferenciaSimulada.mockReset().mockResolvedValue({ id: "pref-123" });
  vi.stubEnv("MP_ACCESS_TOKEN", "TEST-token");
});

const sqlHechos = () => base.hechas.map((consulta) => consulta.sql);

describe("POST /api/pedidos (RF12, RF16, RF17)", () => {
  it("si paga en el local queda pendiente de pago y no descuenta stock hasta que se registre el pago", async () => {
    const respuesta = await request(app).post("/api/pedidos").send(pedidoValido());

    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toMatchObject({ codigo: "SS-0042", estado: "pendiente_pago", metodo_pago: "en_local", total: "24000.00" });
    expect(sqlHechos().some((sql) => sql.includes("UPDATE productos"))).toBe(false);
    expect(sqlHechos().find((sql) => sql.includes("INSERT INTO pedidos"))).not.toContain("pagado_en");
    expect(emailSimulado).toHaveBeenCalledTimes(1);
    expect(emailSimulado.mock.calls[0][0].asunto).toBe("¡Recibimos tu pedido SS-0042!");
  });

  it("con Mercado Pago queda pendiente, no descuenta stock todavía y devuelve la preferencia", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ metodo_pago: "mercadopago" }));

    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toMatchObject({ estado: "pendiente_pago", preferencia_id: "pref-123" });
    expect(sqlHechos().some((sql) => sql.includes("UPDATE productos"))).toBe(false);
    expect(emailSimulado).not.toHaveBeenCalled();
  });

  it("guarda en cada producto el precio normal y el descuento que tenía al comprar", async () => {
    const productos = [{ id: 1, slug: "taza-ceramica", nombre: "Taza de cerámica", precio: "11250.00", precio_anterior: "15000.00", descuento: 25, stock: 10, talles: [], colores: ["Negro"], activo: true, personalizable: true }];
    base = baseSimulada({ productos });
    consultaSimulada.mockReset().mockImplementation(base.responder);
    const respuesta = await request(app).post("/api/pedidos").send(pedidoValido({ items: [{ slug: "taza-ceramica", cantidad: 4, color: "Negro", diseno_url: pedidoValido().items[0].diseno_url }] }));
    expect(respuesta.status).toBe(201);
    expect(respuesta.body.total).toBe("45000.00");
    const item = base.hechas.find((c) => c.sql.includes("INSERT INTO pedido_items"));
    // ..., precio_unitario, precio_lista, descuento
    expect(item.parametros.slice(-3)).toEqual(["11250.00", "15000.00", 25]);
    expect(emailSimulado.mock.calls[0][0].html).toContain("antes $ 15.000, -25%");
  });

  it("sin descuento guarda el precio normal vacío y descuento 0", async () => {
    await request(app).post("/api/pedidos").send(pedidoValido());
    const item = base.hechas.find((c) => c.sql.includes("INSERT INTO pedido_items"));
    expect(item.parametros.slice(-2)).toEqual([null, 0]);
  });

  it("suma centavos sin errores de redondeo", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "remera", cantidad: 3, talle: "M", diseno_url: pedidoValido().items[0].diseno_url }] }));
    expect(respuesta.body.total).toBe("48001.50");
  });

  it("responde 409 si no alcanza el stock", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "remera", cantidad: 4, talle: "S", diseno_url: pedidoValido().items[0].diseno_url }] }));
    expect(respuesta.status).toBe(409);
    expect(respuesta.body.error).toBe("No hay stock suficiente de Remera: quedan 3.");
  });

  it("responde 400 si falta elegir el talle y hay más de uno", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "remera", cantidad: 1, diseno_url: pedidoValido().items[0].diseno_url }] }));
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe("Elegí el talle de Remera.");
  });

  it("responde 409 si el producto ya no existe", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "otro", cantidad: 1, diseno_url: pedidoValido().items[0].diseno_url }] }));
    expect(respuesta.status).toBe(409);
  });

  it("un producto personalizable exige el diseño subido", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "taza-ceramica", cantidad: 1, color: "Negro" }] }));
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe("Subí tu diseño para Taza de cerámica.");
  });

  it("un producto con diseño propio se compra sin subir nada y no guarda diseño aunque llegue uno", async () => {
    await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "remera", cantidad: 1, talle: "M", diseno_url: pedidoValido().items[0].diseno_url }] }));
    const item = base.hechas.find((c) => c.sql.includes("INSERT INTO pedido_items"));
    expect(item.parametros[6]).toBeNull();
  });

  it("con variantes revisa el stock de ese color y talle", async () => {
    base = baseSimulada({ variantes: [
      { producto_id: 2, color: "Blanco", talle: "M", stock: 1 },
      { producto_id: 2, color: "Blanco", talle: "S", stock: 9 },
    ] });
    consultaSimulada.mockImplementation(base.responder);
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "remera", cantidad: 2, talle: "M" }] }));
    expect(respuesta.status).toBe(409);
    expect(respuesta.body.error).toBe("No hay stock suficiente de Remera (Blanco, talle M): quedan 1.");
  });

  it("con variantes, una combinación sin cargar cuenta como sin stock", async () => {
    base = baseSimulada({ variantes: [{ producto_id: 2, color: "Blanco", talle: "S", stock: 9 }] });
    consultaSimulada.mockImplementation(base.responder);
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send(pedidoValido({ items: [{ slug: "remera", cantidad: 1, talle: "M" }] }));
    expect(respuesta.body.error).toBe("Remera (Blanco, talle M) se quedó sin stock.");
  });

  it("responde 400 con el mensaje de la validación", async () => {
    const respuesta = await request(app).post("/api/pedidos").send(pedidoValido({ email: "mal" }));
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe("Revisá tu email.");
  });

  it("responde 503 si se elige Mercado Pago y no está configurado", async () => {
    vi.stubEnv("MP_ACCESS_TOKEN", "");
    const respuesta = await request(app).post("/api/pedidos").send(pedidoValido({ metodo_pago: "mercadopago" }));
    expect(respuesta.status).toBe(503);
  });
});

describe("GET /api/pedidos/seguimiento (RF18)", () => {
  it("pide código y email", async () => {
    const respuesta = await request(app).get("/api/pedidos/seguimiento?codigo=SS-0042");
    expect(respuesta.status).toBe(400);
  });

  it("busca con el código en mayúsculas y el email en minúsculas, y da 404 si no coincide", async () => {
    consultaSimulada.mockResolvedValue({ rows: [] });
    const respuesta = await request(app).get("/api/pedidos/seguimiento?codigo=ss-0042&email=LUCIA@EJEMPLO.COM");
    expect(respuesta.status).toBe(404);
    expect(consultaSimulada.mock.calls.at(-1)[1]).toEqual(["SS-0042", "lucia@ejemplo.com"]);
  });

  it("devuelve el estado del pedido", async () => {
    consultaSimulada.mockResolvedValue({ rows: [{ codigo: "SS-0042", estado: "en_produccion", items: [] }] });
    const respuesta = await request(app).get("/api/pedidos/seguimiento?codigo=SS-0042&email=lucia@ejemplo.com");
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.estado).toBe("en_produccion");
  });
});
