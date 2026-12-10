import test from "node:test";
import assert from "node:assert/strict";
import {
  formatCorrelativo,
  round2,
  round3,
  movimientoSchema,
  emitirComprobanteSchema,
  anularComprobanteSchema,
} from "../src/lib/validations/fase2";

test("formatCorrelativo genera formato NV-000001 secuencial", () => {
  assert.equal(formatCorrelativo(1), "NV-000001");
  assert.equal(formatCorrelativo(42), "NV-000042");
  assert.equal(formatCorrelativo(123456), "NV-123456");
});

test("round2 y round3 evitan imprecisiones de punto flotante", () => {
  assert.equal(round2(2.5 * 3.35), 8.38);
  assert.equal(round2(0.1 + 0.2), 0.3);
  assert.equal(round3(10 - 2.375), 7.625);
});

test("movimientoSchema exige motivo y tipo válido", () => {
  const ok = movimientoSchema.safeParse({
    productoId: 1,
    tipo: "ENTRADA",
    cantidad: 5,
    motivo: "Reposición proveedor",
  });
  assert.equal(ok.success, true);

  const badMotivo = movimientoSchema.safeParse({
    productoId: 1,
    tipo: "SALIDA",
    cantidad: 2,
    motivo: "ab",
  });
  assert.equal(badMotivo.success, false);
});

test("emitirComprobanteSchema exige al menos 1 ítem con cantidad positiva", () => {
  const empty = emitirComprobanteSchema.safeParse({ items: [] });
  assert.equal(empty.success, false);

  const zeroQty = emitirComprobanteSchema.safeParse({
    items: [{ productoId: 1, cantidad: 0 }],
  });
  assert.equal(zeroQty.success, false);

  const valid = emitirComprobanteSchema.safeParse({
    clienteNombre: "Juan Pérez",
    items: [
      { productoId: 1, cantidad: 2.5 },
      { productoId: 2, cantidad: 3 },
    ],
  });
  assert.equal(valid.success, true);
});

test("anularComprobanteSchema exige motivo de anulación", () => {
  const bad = anularComprobanteSchema.safeParse({
    comprobanteId: 10,
    motivoAnulacion: "no",
  });
  assert.equal(bad.success, false);

  const ok = anularComprobanteSchema.safeParse({
    comprobanteId: 10,
    motivoAnulacion: "Error en cantidad despachada",
  });
  assert.equal(ok.success, true);
});
