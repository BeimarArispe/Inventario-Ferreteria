"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validations/fase3";
import type { ActionResult } from "@/lib/validations/inventario";

export async function loginAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Datos inválidos.",
    };
  }

  const { email, password } = parsed.data;
  const user = await prisma.usuario.findUnique({
    where: { email },
  });

  if (!user || !user.activo || !verifyPassword(password, user.passwordHash)) {
    return {
      ok: false,
      error: "Correo o contraseña incorrectos.",
    };
  }

  await setSessionCookie(user.id);
  return { ok: true };
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}
