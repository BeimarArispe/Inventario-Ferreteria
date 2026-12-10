import { prisma } from "@/lib/prisma";
import { ComprobantesClient } from "@/components/inventario/comprobantes-client";

export const dynamic = "force-dynamic";

export default async function ComprobantesPage() {
  const comprobantes = await prisma.comprobante.findMany({
    orderBy: { fechaEmision: "desc" },
    take: 200,
    include: {
      _count: { select: { detalles: true } },
    },
  });

  const rows = comprobantes.map((c) => ({
    id: c.id,
    numeroCorrelativo: c.numeroCorrelativo,
    fechaEmision: c.fechaEmision.toISOString(),
    clienteNombre: c.clienteNombre,
    total: Number(c.total),
    estado: c.estado,
    itemsCount: c._count.detalles,
  }));

  return <ComprobantesClient comprobantes={rows} />;
}
