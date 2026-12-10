"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import {
  usuarioCreateSchema,
  usuarioUpdateSchema,
  type UsuarioCreateInput,
  type UsuarioUpdateInput,
} from "@/lib/validations/fase3";
import type { ActionResult } from "@/lib/validations/inventario";

async function assertAdmin(): Promise<{ ok: true; userId: number } | { ok: false; error: string }> {
  const user = await getCurrentUser();
  if (!user || user.rol !== "ADMIN") {
    return { ok: false, error: "Solo un administrador puede gestionar usuarios." };
  }
  return { ok: true, userId: user.id };
}

export async function createUsuario(
  input: UsuarioCreateInput
): Promise<ActionResult> {
  const auth = await assertAdmin();
  if (!auth.ok) return auth;

  const parsed = usuarioCreateSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }

  const { nombre, email, password, rol } = parsed.data;
  const exists = await prisma.usuario.findUnique({ where: { email } });
  if (exists) {
    return {
      ok: false,
      error: "Ya existe un usuario con ese correo.",
      fieldErrors: { email: "Correo ya registrado" },
    };
  }

  await prisma.usuario.create({
    data: {
      nombre,
      email,
      passwordHash: hashPassword(password),
      rol,
    },
  });

  revalidatePath("/usuarios");
  return { ok: true };
}

export async function updateUsuario(
  id: number,
  input: UsuarioUpdateInput
): Promise<ActionResult> {
  const auth = await assertAdmin();
  if (!auth.ok) return auth;

  const parsed = usuarioUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }

  const { nombre, rol, password } = parsed.data;
  if (id === auth.userId && rol !== "ADMIN") {
    return {
      ok: false,
      error: "No puedes quitarte el rol de Administrador a ti mismo.",
    };
  }

  await prisma.usuario.update({
    where: { id },
    data: {
      nombre,
      rol,
      ...(password ? { passwordHash: hashPassword(password) } : {}),
    },
  });

  revalidatePath("/usuarios");
  return { ok: true };
}

export async function toggleUsuarioActivo(
  id: number,
  activo: boolean
): Promise<ActionResult> {
  const auth = await assertAdmin();
  if (!auth.ok) return auth;

  if (id === auth.userId && !activo) {
    return { ok: false, error: "No puedes desactivar tu propia cuenta." };
  }

  await prisma.usuario.update({
    where: { id },
    data: { activo },
  });

  revalidatePath("/usuarios");
  return { ok: true };
}
