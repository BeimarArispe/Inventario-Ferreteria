import { prisma } from "@/lib/prisma";
import { ProveedoresClient } from "@/components/inventario/proveedores-client";

export const dynamic = "force-dynamic";

export default async function ProveedoresPage() {
  const proveedores = await prisma.proveedor.findMany({
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
    include: {
      _count: {
        select: { productos: { where: { activo: true } } },
      },
    },
  });

  const rows = proveedores.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    telefono: p.telefono,
    correo: p.correo,
    notas: p.notas,
    activo: p.activo,
    productosCount: p._count.productos,
  }));

  return <ProveedoresClient proveedores={rows} />;
}
