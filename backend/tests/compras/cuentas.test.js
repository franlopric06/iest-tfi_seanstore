import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const { consultaSimulada, emailSimulado } = vi.hoisted(() => ({ consultaSimulada: vi.fn(), emailSimulado: vi.fn() }));

vi.mock("../../src/db/conexion.js", () => ({
  consulta: consultaSimulada,
  transaccion: (trabajo) => trabajo(consultaSimulada),
}));
vi.mock("../../src/services/email.js", () => ({ enviarEmail: emailSimulado }));

const { default: app } = await import("../../src/app.js");
const { nombreMostrado } = await import("../../src/controllers/resenas.controller.js");

const SECRETO = "secreto-de-prueba-largo";
const HASH = await bcrypt.hash("una clave larga", 4);
const USUARIO = { id: 7, nombre: "Lucía Gómez", email: "lucia@ejemplo.com", telefono: null, password_hash: HASH };
const tokenCliente = () => `Bearer ${jwt.sign({ email: USUARIO.email, rol: "cliente" }, SECRETO, { algorithm: "HS256", subject: "7" })}`;
const tokenAdmin = () => `Bearer ${jwt.sign({ email: "admin@seanstore.com", rol: "admin" }, SECRETO, { algorithm: "HS256", subject: "1" })}`;

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", SECRETO);
  emailSimulado.mockReset().mockResolvedValue(true);
  consultaSimulada.mockReset().mockImplementation(async (sql) => {
    if (sql.includes("INSERT INTO usuarios")) return { rows: [USUARIO] };
    if (sql.includes("FROM usuarios WHERE")) return { rows: [USUARIO] };
    return { rows: [] };
  });
});

describe("Cuentas de clientes (etapa 2)", () => {
  it("crea la cuenta, devuelve una sesión de cliente y manda la bienvenida", async () => {
    const respuesta = await request(app)
      .post("/api/cuentas/registro")
      .send({ nombre: "Lucía Gómez", email: "Lucia@Ejemplo.com", contrasena: "una clave larga" });
    expect(respuesta.status).toBe(201);
    expect(respuesta.body.usuario).toEqual({ id: 7, nombre: "Lucía Gómez", email: "lucia@ejemplo.com", telefono: null });
    expect(jwt.verify(respuesta.body.token, SECRETO)).toMatchObject({ rol: "cliente", sub: "7" });
    expect(emailSimulado).toHaveBeenCalledTimes(1);
    const [, parametros] = consultaSimulada.mock.calls.find(([sql]) => sql.includes("INSERT INTO usuarios"));
    expect(parametros[1]).toBe("lucia@ejemplo.com");
    expect(parametros[2]).not.toContain("una clave larga");
  });

  it("pide 8 caracteres de contraseña como mínimo", async () => {
    const respuesta = await request(app)
      .post("/api/cuentas/registro")
      .send({ nombre: "Lucía", email: "l@ejemplo.com", contrasena: "corta" });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toMatch(/8 caracteres/);
  });

  it("avisa si el email ya tiene cuenta", async () => {
    consultaSimulada.mockImplementation(async () => ({ rows: [] }));
    const respuesta = await request(app)
      .post("/api/cuentas/registro")
      .send({ nombre: "Lucía", email: "l@ejemplo.com", contrasena: "una clave larga" });
    expect(respuesta.status).toBe(409);
  });

  it("ingresa con la contraseña correcta y responde igual ante cualquier error", async () => {
    const bien = await request(app).post("/api/cuentas/ingresar").send({ email: "lucia@ejemplo.com", contrasena: "una clave larga" });
    expect(bien.status).toBe(200);
    const mal = await request(app).post("/api/cuentas/ingresar").send({ email: "lucia@ejemplo.com", contrasena: "otra cosa" });
    consultaSimulada.mockImplementation(async () => ({ rows: [] }));
    const inexistente = await request(app).post("/api/cuentas/ingresar").send({ email: "nadie@ejemplo.com", contrasena: "otra cosa" });
    expect(mal.status).toBe(401);
    expect(inexistente.body).toEqual(mal.body);
  });

  it("con el email y la contraseña del panel devuelve la sesión del panel", async () => {
    const hashPanel = await bcrypt.hash("clave del panel larga", 4);
    consultaSimulada.mockImplementation(async (sql) =>
      sql.includes("FROM administradores")
        ? { rows: [{ id: 1, email: "admin@seanstore.com", contrasena_hash: hashPanel }] }
        : { rows: [] },
    );
    const bien = await request(app).post("/api/cuentas/ingresar").send({ email: "admin@seanstore.com", contrasena: "clave del panel larga" });
    expect(bien.status).toBe(200);
    expect(bien.body.rol).toBe("admin");
    expect(jwt.verify(bien.body.token, SECRETO)).toMatchObject({ rol: "admin", sub: "1" });
    const panel = await request(app).get("/api/admin/pedidos").set("Authorization", `Bearer ${bien.body.token}`);
    expect(panel.status).not.toBe(401);

    const mal = await request(app).post("/api/cuentas/ingresar").send({ email: "admin@seanstore.com", contrasena: "otra" });
    expect(mal.status).toBe(401);
  });

  it("la sesión de cliente no abre el panel y la del panel no es una cuenta de cliente", async () => {
    const alPanel = await request(app).get("/api/admin/pedidos").set("Authorization", tokenCliente());
    const aCuenta = await request(app).get("/api/cuentas/yo").set("Authorization", tokenAdmin());
    expect(alPanel.status).toBe(401);
    expect(aCuenta.status).toBe(401);
    const propia = await request(app).get("/api/cuentas/yo").set("Authorization", tokenCliente());
    expect(propia.body.email).toBe("lucia@ejemplo.com");
  });

  it("recuperar responde lo mismo exista o no la cuenta y guarda solo el hash del token", async () => {
    const existe = await request(app).post("/api/cuentas/recuperar").send({ email: "lucia@ejemplo.com" });
    const [, parametros] = consultaSimulada.mock.calls.find(([sql]) => sql.includes("INSERT INTO tokens_recuperacion"));
    expect(parametros[1]).toMatch(/^[a-f0-9]{64}$/);
    const html = emailSimulado.mock.calls[0][0].html;
    const enviado = html.match(/token=([a-f0-9]{64})/)[1];
    expect(enviado).not.toBe(parametros[1]);

    consultaSimulada.mockImplementation(async () => ({ rows: [] }));
    const noExiste = await request(app).post("/api/cuentas/recuperar").send({ email: "nadie@ejemplo.com" });
    expect(noExiste.body).toEqual(existe.body);
  });

  it("un enlace vencido o usado no cambia la contraseña", async () => {
    consultaSimulada.mockImplementation(async () => ({ rows: [] }));
    const respuesta = await request(app)
      .post("/api/cuentas/restablecer")
      .send({ token: "a".repeat(64), contrasena: "otra clave larga" });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toMatch(/venció o ya se usó/);
  });
});

describe("Reseñas (etapa 2)", () => {
  it("muestra el nombre y la inicial del apellido", () => {
    expect(nombreMostrado("Lucía Gómez Pérez")).toBe("Lucía P.");
    expect(nombreMostrado("Lucía")).toBe("Lucía");
    expect(nombreMostrado("")).toBe("Cliente");
  });

  it("no deja opinar a quien no recibió el producto", async () => {
    consultaSimulada.mockImplementation(async (sql) =>
      sql.includes("LEFT JOIN LATERAL") ? { rows: [{ producto_id: 1, pedido_id: null, ya_reseno: false }] } : { rows: [] },
    );
    const respuesta = await request(app)
      .post("/api/productos/taza-ceramica/resenas")
      .set("Authorization", tokenCliente())
      .send({ estrellas: 5 });
    expect(respuesta.status).toBe(403);
    expect(respuesta.body.error).toMatch(/cuando recibas/);
  });

  it("pide sesión para opinar y estrellas de 1 a 5", async () => {
    const sinSesion = await request(app).post("/api/productos/taza-ceramica/resenas").send({ estrellas: 5 });
    expect(sinSesion.status).toBe(401);
    const malas = await request(app)
      .post("/api/productos/taza-ceramica/resenas")
      .set("Authorization", tokenCliente())
      .send({ estrellas: 6 });
    expect(malas.status).toBe(400);
  });
});
