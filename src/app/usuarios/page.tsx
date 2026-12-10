import { prisma } from "@/lib/prisma";
import { requireRole, type UserRole } from "@/lib/auth";
import { UsuariosClient } from "@/components/inventario/usuarios-client";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const currentUser = await requireRole(["ADMIN"]);

  const usuarios = await prisma.usuario.findMany({
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      activo: true,
    },
  });

  return (
    <UsuariosClient
      usuarios={usuarios.map((u) => ({ ...u, rol: u.rol as UserRole }))}
      currentUserId={currentUser.id}
    />
  );
}
