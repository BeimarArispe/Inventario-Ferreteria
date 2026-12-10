import test from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  parseSessionToken,
} from "../src/lib/auth";
import { buildCsv } from "../src/lib/csv";
import {
  proveedorSchema,
  usuarioCreateSchema,
} from "../src/lib/validations/fase3";

test("hashPassword y verifyPassword validan contraseñas correctamente", () => {
  const hash = hashPassword("secreto123");
  assert.equal(verifyPassword("secreto123", hash), true);
  assert.equal(verifyPassword("otra-clave", hash), false);
});

test("createSessionToken y parseSessionToken rechazan tokens alterados", () => {
  const token = createSessionToken(7);
  const parsed = parseSessionToken(token);
  assert.deepEqual(parsed, { uid: 7 });

  const tampered = `${token}x`;
  assert.equal(parseSessionToken(tampered), null);
});

test("buildCsv incluye BOM UTF-8 y escapa comas y comillas", () => {
  const csv = buildCsv(
    ["SKU", "Nombre"],
    [["HM-01", 'Martillo "Pro", 16 oz']]
  );
  assert.equal(csv.startsWith("\uFEFF"), true);
  assert.equal(csv.includes('"Martillo ""Pro"", 16 oz"'), true);
});

test("proveedorSchema y usuarioCreateSchema validan datos correctamente", () => {
  assert.equal(
    proveedorSchema.safeParse({
      nombre: "Distribuidora Sur",
      correo: "ventas@sur.com",
    }).success,
    true
  );
  assert.equal(
    proveedorSchema.safeParse({
      nombre: "Distribuidora Sur",
      correo: "no-es-correo",
    }).success,
    false
  );

  assert.equal(
    usuarioCreateSchema.safeParse({
      nombre: "Carlos",
      email: "carlos@ferreteria.local",
      password: "password123",
      rol: "ALMACENERO",
    }).success,
    true
  );
  assert.equal(
    usuarioCreateSchema.safeParse({
      nombre: "Carlos",
      email: "carlos@ferreteria.local",
      password: "123",
      rol: "ALMACENERO",
    }).success,
    false
  );
});
