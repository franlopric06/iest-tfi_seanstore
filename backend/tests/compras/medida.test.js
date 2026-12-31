import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { DISENO } from "../ayudas/pedidos.js";
import { validarPedidoMedida } from "../../src/validaciones/pedidoMedida.js";

const { consultaSimulada, emailSimulado } = vi.hoisted(() => ({ consultaSimulada: vi.fn(), emailSimulado: vi.fn() }));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));

const { default: app } = await import("../../src/app.js");

const SECRETO = "secreto-de-prueba-largo";
const ADMIN = `Bearer ${jwt.sign({ email: "admin@seanstore.com", rol: "admin" }, SECRETO, { algorithm: "HS256", subject: "1" })}`;

const pedidoMedida = (cambios = {}) => ({
  nombre: "Juan Pérez",
  email: "juan@ejemplo.com",
  telefono: "3837111222",
  tipo_entrega: "retiro",
  items: [{ producto_id: 1, cantidad: 12, precio_unitario: 10500, color: "Blanco", nota: "Logo del club", diseno_url: DISENO }],
  ...cambios,
});

let pendiente;
beforeEach(() => {
  vi.stubEnv("JWT_SECRET", SECRETO);
  emailSimulado.mockReset().mockResolvedValue(true);
  pendiente = { id: 42, codigo: "SS-0042", estado: "pendiente_pago", metodo_pago: "mercadopago", email: "juan@ejemplo.com", nombre_cliente: "Juan", total: "126000.00", token_pago: null };
  consultaSimulada.mockReset().mockImplementation(async (sql, parametros = []) => {
    if (sql.includes("SELECT id, nombre FROM productos")) return { rows: [{ id: 1, nombre: "Taza de cerámica personalizada" }] };
    if (sql.includes("nextval")) return { rows: [{ id: "42" }] };
    if (sql.includes("INSERT INTO pedidos")) {
      return { rows: [{ id: 42, codigo: parametros[1], nombre_cliente: parametros[2], email: parametros[3], subtotal: parametros[10], costo_envio: parametros[11], total: parametros[12], token_pago: parametros[13] }] };
    }
    if (sql.includes("INSERT INTO pedido_items")) return { rows: [{ nombre_producto: parametros[2], cantidad: parametros[3], precio_unitario: parametros[8] }] };
    if (sql.includes("SELECT * FROM pedidos WHERE id")) return { rows: [pendiente] };
    if (sql.includes("UPDATE pedidos SET token_pago")) return { rows: [{ ...pendiente, token_pago: parametros[0] }] };
    if (sql.includes("UPDATE pedidos SET estado = 'pagado', metodo_pago = $3")) {
      return { rows: [{ ...pendiente, estado: "pagado", metodo_pago: "manual", medio_pago_manual: parametros[0] }] };
    }
    return { rows: [] };
  });
});

describe("Pedidos a medida desde el panel (etapa 2)", () => {
  it("arma el pedido con el precio acordado, crea el enlace y lo manda por email", async () => {
    const respuesta = await request(app).post("/api/admin/pedidos/a-medida").set("Authorization", ADMIN).send(pedidoMedida());
    expect(respuesta.status).toBe(201);
    expect(respuesta.body.total).toBe("126000.00");
    expect(respuesta.body.enlace).toMatch(/\/pagar\/SS-0042\?t=[a-f0-9]{48}$/);
    expect(respuesta.body.email_enviado).toBe(true);
    expect(emailSimulado.mock.calls[0][0].asunto).toBe("Tu pedido SS-0042 está listo para pagar");
  });

  it("suma el costo de envío que pone el negocio", () => {
    const { datos } = validarPedidoMedida(
      pedidoMedida({ tipo_entrega: "envio", direccion_envio: "Belgrano 45", provincia: "Córdoba", localidad: "Córdoba", costo_envio: 6000 }),
    );
    expect(datos.costo_envio).toBe(6000);
    expect(validarPedidoMedida(pedidoMedida({ items: [] })).error).toBe("Agregá al menos un producto.");
    expect(validarPedidoMedida(pedidoMedida({ items: [{ producto_id: 1, cantidad: 1, precio_unitario: 0 }] })).error).toMatch(/precio/);
  });

  it("solo acepta diseños subidos a la tienda", () => {
    const { error } = validarPedidoMedida(pedidoMedida({ items: [{ producto_id: 1, cantidad: 1, precio_unitario: 100, diseno_url: "https://otro.com/x.png" }] }));
    expect(error).toMatch(/diseño/);
  });

  it("registra un pago cobrado por fuera, descuenta stock y confirma por email", async () => {
    const respuesta = await request(app).post("/api/admin/pedidos/42/pago-manual").set("Authorization", ADMIN).send({ medio: "transferencia" });
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({ estado: "pagado", medio_pago_manual: "transferencia" });
    expect(consultaSimulada.mock.calls.find(([sql]) => sql.includes("metodo_pago = $3"))[1]).toEqual(["transferencia", 42, "manual"]);
    expect(consultaSimulada.mock.calls.some(([sql]) => sql.includes("UPDATE producto_variantes"))).toBe(true);
    expect(emailSimulado).toHaveBeenCalledTimes(1);
  });

  it("no registra el pago de un pedido que ya está pagado", async () => {
    pendiente.estado = "pagado";
    const respuesta = await request(app).post("/api/admin/pedidos/42/pago-manual").set("Authorization", ADMIN).send({ medio: "efectivo" });
    expect(respuesta.status).toBe(409);
  });

  it("crea un enlace de pago para un pedido de la tienda que quedó sin pagar", async () => {
    const respuesta = await request(app).post("/api/admin/pedidos/42/enlace").set("Authorization", ADMIN).send({});
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.enlace).toMatch(/\/pagar\/SS-0042\?t=[a-f0-9]{48}$/);
    expect(emailSimulado).not.toHaveBeenCalled();
  });

  it("el enlace público no muestra nada sin el token correcto", async () => {
    consultaSimulada.mockImplementation(async () => ({ rows: [{ ...pendiente, token_pago: "b".repeat(48), items: [] }] }));
    const mal = await request(app).get(`/api/pedidos/pagar/SS-0042?t=${"a".repeat(48)}`);
    const bien = await request(app).get(`/api/pedidos/pagar/SS-0042?t=${"b".repeat(48)}`);
    expect(mal.status).toBe(404);
    expect(bien.status).toBe(200);
    expect(bien.body).not.toHaveProperty("token_pago");
  });
});
