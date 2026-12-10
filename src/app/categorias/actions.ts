"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  categoriaSchema,
  type ActionResult,
  type CategoriaInput,
} from "@/lib/validations/inventario";

async function existsCategoriaByName(nombre: string, excludeId?: number) {
  const todas = await prisma.categoria.findMany({
    select: { id: true, nombre: true },
  });
  const target = nombre.trim().toLowerCase();
  return todas.some(
    (c) => c.nombre.trim().toLowerCase() === target && c.id !== excludeId
  );
}

export async function createCategoria(
  input: CategoriaInput
): Promise<ActionResult> {
  const parsed = categoriaSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Revisa los campos marcados.",
      fieldErrors,
    };
  }

  const { nombre, descripcion } = parsed.data;
  if (await existsCategoriaByName(nombre)) {
    return {
      ok: false,
      error: "Ya existe una categoría con ese nombre.",
      fieldErrors: { nombre: "Ya existe una categoría con ese nombre" },
    };
  }

  await prisma.categoria.create({
    data: {
      nombre,
      descripcion: descripcion || null,
    },
  });

  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}

export async function updateCategoria(
  id: number,
  input: CategoriaInput
): Promise<ActionResult> {
  const parsed = categoriaSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Revisa los campos marcados.",
      fieldErrors,
    };
  }

  const { nombre, descripcion } = parsed.data;
  if (await existsCategoriaByName(nombre, id)) {
    return {
      ok: false,
      error: "Ya existe otra categoría con ese nombre.",
      fieldErrors: { nombre: "Ya existe otra categoría con ese nombre" },
    };
  }

  await prisma.categoria.update({
    where: { id },
    data: {
      nombre,
      descripcion: descripcion || null,
    },
  });

  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}

export async function toggleCategoriaActivo(
  id: number,
  activo: boolean
): Promise<ActionResult> {
  await prisma.categoria.update({
    where: { id },
    data: { activo },
  });

  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}
