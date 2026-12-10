"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  unidadSchema,
  type ActionResult,
  type UnidadInput,
} from "@/lib/validations/inventario";

async function findUnidadDuplicate(
  nombre: string,
  abreviatura: string,
  excludeId?: number
): Promise<{ field: "nombre" | "abreviatura"; message: string } | null> {
  const todas = await prisma.unidadMedida.findMany({
    select: { id: true, nombre: true, abreviatura: true },
  });
  const targetNombre = nombre.trim().toLowerCase();
  const targetAbr = abreviatura.trim().toLowerCase();

  for (const u of todas) {
    if (u.id === excludeId) continue;
    if (u.nombre.trim().toLowerCase() === targetNombre) {
      return {
        field: "nombre",
        message: "Ya existe una unidad con ese nombre",
      };
    }
    if (u.abreviatura.trim().toLowerCase() === targetAbr) {
      return {
        field: "abreviatura",
        message: "Ya existe una unidad con esa abreviatura",
      };
    }
  }
  return null;
}

export async function createUnidad(input: UnidadInput): Promise<ActionResult> {
  const parsed = unidadSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }

  const { nombre, abreviatura, permiteDecimales } = parsed.data;
  const dup = await findUnidadDuplicate(nombre, abreviatura);
  if (dup) {
    return {
      ok: false,
      error: dup.message,
      fieldErrors: { [dup.field]: dup.message },
    };
  }

  await prisma.unidadMedida.create({
    data: { nombre, abreviatura, permiteDecimales },
  });

  revalidatePath("/unidades");
  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}

export async function updateUnidad(
  id: number,
  input: UnidadInput
): Promise<ActionResult> {
  const parsed = unidadSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }

  const { nombre, abreviatura, permiteDecimales } = parsed.data;
  const dup = await findUnidadDuplicate(nombre, abreviatura, id);
  if (dup) {
    return {
      ok: false,
      error: dup.message,
      fieldErrors: { [dup.field]: dup.message },
    };
  }

  await prisma.unidadMedida.update({
    where: { id },
    data: { nombre, abreviatura, permiteDecimales },
  });

  revalidatePath("/unidades");
  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}

export async function toggleUnidadActivo(
  id: number,
  activo: boolean
): Promise<ActionResult> {
  await prisma.unidadMedida.update({
    where: { id },
    data: { activo },
  });

  revalidatePath("/unidades");
  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}
