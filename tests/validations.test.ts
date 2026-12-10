import test from "node:test";
import assert from "node:assert/strict";
import {
  categoriaSchema,
  unidadSchema,
  productoBaseSchema,
  validateCantidadPorUnidad,
} from "../src/lib/validations/inventario";

test("categoriaSchema valida nombre obligatorio y recorta espacios", () => {
  const ok = categoriaSchema.safeParse({
    nombre: "  Plomería  ",
    descripcion: "Tubos y llaves",
  });
  assert.equal(ok.success, true);
  if (ok.success) {
    assert.equal(ok.data.nombre, "Plomería");
  }

  const bad = categoriaSchema.safeParse({ nombre: "A" });
  assert.equal(bad.success, false);
});

test("unidadSchema valida nombre, abreviatura y bandera decimal", () => {
  const ok = unidadSchema.safeParse({
    nombre: "Metro",
    abreviatura: "m",
    permiteDecimales: true,
  });
  assert.equal(ok.success, true);

  const bad = unidadSchema.safeParse({
    nombre: "Metro",
    abreviatura: "",
    permiteDecimales: true,
  });
  assert.equal(bad.success, false);
});

test("productoBaseSchema normaliza SKU a mayúsculas y rechaza negativos", () => {
  const ok = productoBaseSchema.safeParse({
    sku: "ele-cab-12",
    nombre: "Cable THW 12",
    categoriaId: "1",
    unidadMedidaId: "6",
    precioUnitario: "12.50",
    stockActual: "25.5",
    stockMinimo: "5",
  });
  assert.equal(ok.success, true);
  if (ok.success) {
    assert.equal(ok.data.sku, "ELE-CAB-12");
    assert.equal(ok.data.precioUnitario, 12.5);
  }

  const negStock = productoBaseSchema.safeParse({
    sku: "TOR-01",
    nombre: "Tornillo 1/4",
    categoriaId: 1,
    unidadMedidaId: 1,
    precioUnitario: 1.5,
    stockActual: -1,
    stockMinimo: 0,
  });
  assert.equal(negStock.success, false);

  const badPrice = productoBaseSchema.safeParse({
    sku: "TOR-01",
    nombre: "Tornillo 1/4",
    categoriaId: 1,
    unidadMedidaId: 1,
    precioUnitario: 1.555,
    stockActual: 10,
    stockMinimo: 2,
  });
  assert.equal(badPrice.success, false);
});

test("validateCantidadPorUnidad aplica reglas de enteros vs decimales", () => {
  assert.equal(validateCantidadPorUnidad(10, false, "Stock"), null);
  assert.notEqual(validateCantidadPorUnidad(2.5, false, "Stock"), null);

  assert.equal(validateCantidadPorUnidad(2.5, true, "Stock"), null);
  assert.equal(validateCantidadPorUnidad(0.125, true, "Stock"), null);
  assert.notEqual(validateCantidadPorUnidad(0.1234, true, "Stock"), null);
  assert.notEqual(validateCantidadPorUnidad(-1, true, "Stock"), null);
});
