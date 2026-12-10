import { prisma } from "@/lib/prisma";
import { CategoriasClient } from "@/components/inventario/categorias-client";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const categorias = await prisma.categoria.findMany({
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
    include: {
      _count: {
        select: {
          productos: { where: { activo: true } },
        },
      },
    },
  });

  const rows = categorias.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    descripcion: c.descripcion,
    activo: c.activo,
    productosCount: c._count.productos,
  }));

  return <CategoriasClient categorias={rows} />;
}
