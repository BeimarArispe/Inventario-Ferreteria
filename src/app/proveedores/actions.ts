"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { proveedorSchema, type ProveedorInput } from "@/lib/validations/fase3";
import type { ActionResult } from "@/lib/validations/inventario";

async function existsProveedorByName(nombre: string, excludeId?: number) {
  const todos = await prisma.proveedor.findMany({
    select: { id: true, nombre: true },
  });
  const target = nombre.trim().toLowerCase();
  return todos.some(
    (p) => p.nombre.trim().toLowerCase() === target && p.id !== excludeId
  );
}

export async function createProveedor(
  input: ProveedorInput
): Promise<ActionResult> {
  const parsed = proveedorSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }

  const { nombre, telefono, correo, notas } = parsed.data;
  if (await existsProveedorByName(nombre)) {
    return {
      ok: false,
      error: "Ya existe un proveedor con ese nombre.",
      fieldErrors: { nombre: "Ya existe un proveedor con ese nombre" },
    };
  }

  await prisma.proveedor.create({
    data: {
      nombre,
      telefono: telefono || null,
      correo: correo || null,
      notas: notas || null,
    },
  });

  revalidatePath("/proveedores");
  revalidatePath("/productos");
  return { ok: true };
}

export async function updateProveedor(
  id: number,
  input: ProveedorInput
): Promise<ActionResult> {
  const parsed = proveedorSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }

  const { nombre, telefono, correo, notas } = parsed.data;
  if (await existsProveedorByName(nombre, id)) {
    return {
      ok: false,
      error: "Ya existe otro proveedor con ese nombre.",
      fieldErrors: { nombre: "Ya existe otro proveedor con ese nombre" },
    };
  }

  await prisma.proveedor.update({
    where: { id },
    data: {
      nombre,
      telefono: telefono || null,
      correo: correo || null,
      notas: notas || null,
    },
  });

  revalidatePath("/proveedores");
  revalidatePath("/productos");
  return { ok: true };
}

export async function toggleProveedorActivo(
  id: number,
  activo: boolean
): Promise<ActionResult> {
  await prisma.proveedor.update({
    where: { id },
    data: { activo },
  });

  revalidatePath("/proveedores");
  revalidatePath("/productos");
  return { ok: true };
}
