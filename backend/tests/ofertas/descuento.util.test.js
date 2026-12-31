import { describe, expect, it } from "vitest";
import { precioConDescuento, validarDescuento } from "../../src/utils/descuento.js";

describe("Cuenta del descuento", () => {
  it("aplica el porcentaje y redondea a $10", () => {
    expect(precioConDescuento(12000, 20)).toBe(9600);
    expect(precioConDescuento(18500, 15)).toBe(15730);
    expect(precioConDescuento(3333, 10)).toBe(3000);
    expect(precioConDescuento(12000, 0)).toBe(12000);
  });

  it("acepta sin descuento, o de 1 a 90 % con fecha de fin opcional", () => {
    expect(validarDescuento({})).toBeNull();
    expect(validarDescuento({ descuento: 0, descuento_hasta: null })).toBeNull();
    expect(validarDescuento({ descuento: 20, descuento_hasta: "2027-01-06" })).toBeNull();
    expect(validarDescuento({ descuento: 95 })).toMatch(/entre 1 y 90/);
    expect(validarDescuento({ descuento: 12.5 })).toMatch(/entre 1 y 90/);
    expect(validarDescuento({ descuento: 20, descuento_hasta: "6 de enero" })).toMatch(/fecha/);
  });
});
