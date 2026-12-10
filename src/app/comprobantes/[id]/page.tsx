import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ComprobanteDetalleClient } from "@/components/inventario/comprobante-detalle-client";

export const dynamic = "force-dynamic";

export default async function ComprobanteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const comprobante = await prisma.comprobante.findUnique({
    where: { id: numericId },
    include: {
      detalles: {
        orderBy: { id: "asc" },
      },
    },
  });

  if (!comprobante) {
    notFound();
  }

  return (
    <ComprobanteDetalleClient
      comprobante={{
        id: comprobante.id,
        numeroCorrelativo: comprobante.numeroCorrelativo,
        fechaEmision: comprobante.fechaEmision.toISOString(),
        clienteNombre: comprobante.clienteNombre,
        clienteDocumento: comprobante.clienteDocumento,
        subtotal: Number(comprobante.subtotal),
        total: Number(comprobante.total),
        estado: comprobante.estado,
        observaciones: comprobante.observaciones,
        motivoAnulacion: comprobante.motivoAnulacion,
        anuladoEn: comprobante.anuladoEn?.toISOString() ?? null,
        detalles: comprobante.detalles.map((d) => ({
          id: d.id,
          nombreProductoSnapshot: d.nombreProductoSnapshot,
          unidadAbreviaturaSnapshot: d.unidadAbreviaturaSnapshot,
          cantidad: Number(d.cantidad),
          precioUnitarioSnapshot: Number(d.precioUnitarioSnapshot),
          subtotalLinea: Number(d.subtotalLinea),
        })),
      }}
    />
  );
}
