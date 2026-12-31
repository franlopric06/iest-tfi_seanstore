import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const api = vi.hoisted(() => ({
  obtenerFotosProducto: vi.fn(),
  subirFotoProducto: vi.fn(),
  borrarFotoProducto: vi.fn(),
  elegirFotoPrincipal: vi.fn(),
}));

vi.mock("../src/services/api.js", () => api);

const { default: FotosProducto } = await import("../src/components/admin/FotosProducto.jsx");

const producto = { id: 3, nombre: "Llavero" };
const fotos = [
  { id: 10, url: "/img/productos/llavero.webp", alt: "Llavero blanco", generada_con_ia: true, orden: 1 },
  { id: 11, url: "https://abc.public.blob.vercel-storage.com/x.jpg", alt: "Llavero real", generada_con_ia: false, orden: 2 },
];
const archivo = (tipo = "image/jpeg", tamano = 1000, nombre = "foto.jpg") =>
  new File([new Uint8Array(tamano)], nombre, { type: tipo });

beforeEach(() => {
  Object.values(api).forEach((funcion) => funcion.mockReset());
  api.obtenerFotosProducto.mockResolvedValue(fotos);
});
afterEach(cleanup);

describe("FotosProducto", () => {
  it("muestra las fotos con su alt, la principal y la leyenda de IA", async () => {
    render(<FotosProducto producto={producto} />);

    const lista = await screen.findByRole("list", { name: "Fotos del producto" });
    expect(within(lista).getByRole("img", { name: "Llavero blanco" })).toBeInTheDocument();
    expect(within(lista).getByText("Principal")).toBeInTheDocument();
    expect(within(lista).getAllByText("«Generado con IA»")).toHaveLength(1);
    expect(api.obtenerFotosProducto).toHaveBeenCalledWith(3);
  });

  it("avisa cuando el producto no tiene fotos", async () => {
    api.obtenerFotosProducto.mockResolvedValue([]);
    render(<FotosProducto producto={producto} />);

    expect(await screen.findByText("Este producto todavía no tiene fotos.")).toBeInTheDocument();
  });

  it("B3-R1 · elige varias fotos a la vez y las sube con su descripción y la marca de IA", async () => {
    api.subirFotoProducto.mockResolvedValue({ id: 12 });
    const alCambiar = vi.fn();
    const usuario = userEvent.setup();
    render(<FotosProducto producto={producto} alCambiar={alCambiar} />);

    await screen.findByRole("list", { name: "Fotos del producto" });
    const primera = archivo("image/jpeg", 1000, "a.jpg");
    const segunda = archivo("image/png", 1000, "b.png");
    await usuario.upload(screen.getByLabelText(/Elegir fotos/), [primera, segunda]);
    const lista = screen.getByRole("list", { name: "Para subir" });
    const [descripcion] = within(lista).getAllByLabelText("Descripción de la foto");
    await usuario.type(descripcion, "Llavero con nombre");
    await usuario.click(within(lista).getAllByLabelText("La foto fue generada con IA")[1]);
    await usuario.click(screen.getByRole("button", { name: "Subir 2 fotos" }));

    expect(api.subirFotoProducto).toHaveBeenNthCalledWith(1, 3, { archivo: primera, alt: "Llavero con nombre", generadaConIA: false });
    // Sin descripción usa el nombre del producto.
    expect(api.subirFotoProducto).toHaveBeenNthCalledWith(2, 3, { archivo: segunda, alt: "Llavero", generadaConIA: true });
    expect(await screen.findByRole("status")).toHaveTextContent("2 fotos subidas");
    expect(alCambiar).toHaveBeenCalled();
    expect(screen.queryByRole("list", { name: "Para subir" })).not.toBeInTheDocument();
  });

  it("B3-R3 · descarta archivos que no son foto o pesan más de 2 MB, y se pueden quitar de la lista", async () => {
    const usuario = userEvent.setup({ applyAccept: false });
    render(<FotosProducto producto={producto} />);
    await screen.findByRole("list", { name: "Fotos del producto" });

    await usuario.upload(screen.getByLabelText(/Elegir fotos/), [
      archivo("application/pdf", 1000, "menu.pdf"),
      archivo("image/png", 2 * 1024 * 1024 + 1, "grande.png"),
      archivo("image/jpeg", 1000, "buena.jpg"),
    ]);
    const avisos = screen.getByRole("alert");
    expect(avisos).toHaveTextContent("menu.pdf: La foto tiene que ser JPG, PNG o WebP.");
    expect(avisos).toHaveTextContent("grande.png: La foto pesa más de 2 MB.");
    expect(screen.getByRole("button", { name: "Subir 1 foto" })).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Quitar buena.jpg de la lista" }));
    expect(screen.queryByRole("button", { name: "Subir 1 foto" })).not.toBeInTheDocument();
    expect(api.subirFotoProducto).not.toHaveBeenCalled();
  });

  it("B3-R4 · pide confirmar antes de borrar una foto", async () => {
    api.borrarFotoProducto.mockResolvedValue([]);
    const usuario = userEvent.setup();
    render(<FotosProducto producto={producto} />);

    await usuario.click(await screen.findByRole("button", { name: "Borrar: Llavero real" }));
    expect(api.borrarFotoProducto).not.toHaveBeenCalled();
    await usuario.click(screen.getByRole("button", { name: "Sí, borrar" }));

    expect(api.borrarFotoProducto).toHaveBeenCalledWith(11);
    expect(await screen.findByRole("status")).toHaveTextContent("Foto borrada.");
  });

  it("B3-R5 · elige otra foto como principal", async () => {
    api.elegirFotoPrincipal.mockResolvedValue(fotos);
    const usuario = userEvent.setup();
    render(<FotosProducto producto={producto} />);

    await usuario.click(await screen.findByRole("button", { name: "Hacer principal" }));

    expect(api.elegirFotoPrincipal).toHaveBeenCalledWith(11);
  });

  it("muestra el mensaje del servidor si rechaza la foto y la deja en la lista", async () => {
    api.subirFotoProducto.mockRejectedValue(
      Object.assign(new Error("La subida de fotos todavía no está configurada."), { status: 503 }),
    );
    const usuario = userEvent.setup();
    render(<FotosProducto producto={producto} />);

    await screen.findByRole("list", { name: "Fotos del producto" });
    await usuario.upload(screen.getByLabelText(/Elegir fotos/), archivo());
    await usuario.click(screen.getByRole("button", { name: "Subir 1 foto" }));

    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent("No pudimos subir: foto.jpg.");
    expect(aviso).toHaveTextContent("todavía no está configurada");
    expect(screen.getByRole("button", { name: "Subir 1 foto" })).toBeInTheDocument();
  });
});
