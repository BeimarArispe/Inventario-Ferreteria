import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET() {
  const productos = await prisma.producto.findMany({
    where: { activo: true },
    orderBy: { stockActual: "asc" },
    include: {
      categoria: { select: { nombre: true } },
      unidadMedida: { select: { abreviatura: true } },
      proveedor: { select: { nombre: true, telefono: true } },
    },
  });

  const bajos = productos.filter(
    (p) => Number(p.stockActual) <= Number(p.stockMinimo)
  );

  const headers = [
    "SKU",
    "Nombre",
    "Categoria",
    "Stock Actual",
    "Stock Minimo",
    "Unidad",
    "Condicion",
    "Proveedor",
    "Telefono Proveedor",
  ];

  const rows = bajos.map((p) => [
    p.sku,
    p.nombre,
    p.categoria.nombre,
    Number(p.stockActual),
    Number(p.stockMinimo),
    p.unidadMedida.abreviatura,
    Number(p.stockActual) <= 0 ? "Agotado" : "Stock bajo",
    p.proveedor?.nombre ?? "",
    p.proveedor?.telefono ?? "",
  ]);

  const csv = buildCsv(headers, rows);
  const dateTag = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reposicion-stock-bajo-${dateTag}.csv"`,
    },
  });
}
