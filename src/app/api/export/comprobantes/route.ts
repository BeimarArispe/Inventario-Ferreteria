import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET() {
  const comprobantes = await prisma.comprobante.findMany({
    orderBy: { fechaEmision: "desc" },
    include: { _count: { select: { detalles: true } } },
  });

  const headers = [
    "Numero",
    "Fecha Emision",
    "Cliente",
    "Documento Cliente",
    "Items",
    "Total",
    "Estado",
    "Motivo Anulacion",
  ];

  const rows = comprobantes.map((c) => [
    c.numeroCorrelativo,
    c.fechaEmision.toISOString(),
    c.clienteNombre ?? "Publico general",
    c.clienteDocumento ?? "",
    c._count.detalles,
    Number(c.total).toFixed(2),
    c.estado,
    c.motivoAnulacion ?? "",
  ]);

  const csv = buildCsv(headers, rows);
  const dateTag = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="comprobantes-${dateTag}.csv"`,
    },
  });
}
