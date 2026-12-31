import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  obtenerProductosAdmin: vi.fn(),
  obtenerTaller: vi.fn(),
  guardarTextoTaller: vi.fn(),
}));

vi.mock("../src/services/api.js", () => api);

const compras = vi.hoisted(() => ({
  obtenerPedidosAdmin: vi.fn(),
  obtenerArrepentimientosAdmin: vi.fn(),
  cambiarEstadoArrepentimiento: vi.fn(),
  obtenerClientesAdmin: vi.fn(() => Promise.resolve([])),
  obtenerResenasAdmin: vi.fn(() => Promise.resolve([])),
  obtenerZonasAdmin: vi.fn(() => Promise.resolve([])),
  guardarZonasAdmin: vi.fn(),
  cambiarEstadoResena: vi.fn(),
  obtenerBalance: vi.fn(() => new Promise(() => {})),
}));

vi.mock("../src/services/compras.js", () => compras);

const irAProductos = () =>
  userEvent.setup().click(screen.getByRole("tab", { name: "Productos" }));

import { MemoryRouter } from "react-router-dom";
import PanelSinRouter from "../src/pages/admin/Panel.jsx";

const Panel = ({ ruta = "/admin" }) => (
  <MemoryRouter initialEntries={[ruta]}>
    <PanelSinRouter />
  </MemoryRouter>
);

const contenidoTaller = {
  titulo: "Nuestro taller",
  parrafo: "Cada pedido se diseña y se estampa en nuestro taller de Tinogasta.",
  fotos: [],
};

afterEach(cleanup);
beforeEach(() => {
  compras.obtenerPedidosAdmin.mockResolvedValue([]);
  compras.obtenerArrepentimientosAdmin.mockResolvedValue([]);
  api.obtenerProductosAdmin.mockResolvedValue([]);
  api.obtenerTaller.mockResolvedValue(contenidoTaller);
});

describe("Panel", () => {
  it("abre la sección que viene en la dirección (al volver de un producto)", async () => {
    render(<Panel ruta="/admin?seccion=productos" />);
    expect(screen.getByRole("tab", { name: "Productos" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Pedidos" })).toHaveAttribute("aria-selected", "false");
  });

  it("con una sección inventada en la dirección abre Pedidos", () => {
    render(<Panel ruta="/admin?seccion=cualquiera" />);
    expect(screen.getByRole("tab", { name: "Pedidos" })).toHaveAttribute("aria-selected", "true");
  });

  it("muestra el título y evita la indexación", async () => {
    render(<Panel />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Panel de administración" }),
    ).toBeInTheDocument();
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
  });

  it("presenta las pestañas accesibles, abre en Pedidos y permite cambiar de sección", async () => {
    const usuario = userEvent.setup();
    render(<Panel />);

    const pedidos = screen.getByRole("tab", { name: "Pedidos" });
    const productos = screen.getByRole("tab", { name: "Productos" });
    expect(screen.getAllByRole("tab").map((pestaña) => pestaña.textContent)).toEqual([
      "Pedidos",
      "Balance",
      "Productos",
      "Ofertas",
      "Clientes",
      "Reseñas",
      "Envíos",
      "Nuestro taller",
      "Arrepentimientos",
    ]);
    expect(pedidos).toHaveAttribute("aria-selected", "true");
    // La sección elegida se pinta entera de su color (Pedidos: magenta).
    expect(pedidos).toHaveClass("bg-magenta", "text-white");
    expect(await screen.findByText("Todavía no hay pedidos.")).toBeInTheDocument();

    await usuario.click(productos);

    expect(productos).toHaveAttribute("aria-selected", "true");
    expect(productos).toHaveClass("bg-violeta");
    expect(pedidos).not.toHaveClass("bg-magenta");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", productos.id);
    expect(screen.getByRole("heading", { level: 2, name: "Productos" })).toBeInTheDocument();
  });

  it("cambia de pestaña con las flechas del teclado", async () => {
    const usuario = userEvent.setup();
    render(<Panel />);

    const productos = screen.getByRole("tab", { name: "Productos" });
    const ofertas = screen.getByRole("tab", { name: "Ofertas" });
    productos.focus();
    await usuario.keyboard("{ArrowRight}");

    expect(ofertas).toHaveFocus();
    expect(ofertas).toHaveAttribute("aria-selected", "true");
  });

  it("muestra carga y estado vacío de los productos administrativos", async () => {
    api.obtenerProductosAdmin.mockReturnValue(new Promise(() => {}));
    const { unmount } = render(<Panel />);
    await irAProductos();

    expect(screen.getByRole("status", { name: "Cargando productos del panel" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    unmount();

    api.obtenerProductosAdmin.mockResolvedValue([]);
    render(<Panel />);
    await irAProductos();
    expect(await screen.findByText("Todavía no hay productos cargados.")).toBeInTheDocument();
  });

  it("muestra un error de carga y permite volver a pedir los productos", async () => {
    api.obtenerProductosAdmin
      .mockRejectedValueOnce(new Error("Falló la API"))
      .mockResolvedValueOnce([]);
    const usuario = userEvent.setup();
    render(<Panel />);
    await usuario.click(screen.getByRole("tab", { name: "Productos" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Algo salió mal, probá de nuevo",
    );
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Todavía no hay productos cargados.")).toBeInTheDocument();
    expect(api.obtenerProductosAdmin).toHaveBeenCalledTimes(2);
  });

  it("muestra el editor del taller dentro de su pestaña", async () => {
    const usuario = userEvent.setup();
    render(<Panel />);

    await usuario.click(screen.getByRole("tab", { name: "Nuestro taller" }));

    expect(
      await screen.findByRole("heading", { name: "Editá el texto de Nuestro taller" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Título")).toHaveValue("Nuestro taller");
    expect(
      screen.getByLabelText("Párrafo"),
    ).toHaveValue("Cada pedido se diseña y se estampa en nuestro taller de Tinogasta.");
    expect(api.obtenerTaller).toHaveBeenCalled();
  });
});
