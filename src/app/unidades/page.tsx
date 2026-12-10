import { prisma } from "@/lib/prisma";
import { UnidadesClient } from "@/components/inventario/unidades-client";

export const dynamic = "force-dynamic";

export default async function UnidadesPage() {
  const unidades = await prisma.unidadMedida.findMany({
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
    include: {
      _count: {
        select: {
          productos: { where: { activo: true } },
        },
      },
    },
  });

  const rows = unidades.map((u) => ({
    id: u.id,
    nombre: u.nombre,
    abreviatura: u.abreviatura,
    permiteDecimales: u.permiteDecimales,
    activo: u.activo,
    productosCount: u._count.productos,
  }));

  return <UnidadesClient unidades={rows} />;
}
