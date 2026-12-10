import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET() {
  const productos = await prisma.producto.findMany({
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
    include: {
      categoria: { select: { nombre: true } },
      unidadMedida: { select: { abreviatura: true } },
      proveedor: { select: { nombre: true } },
    },
  });

  const headers = [
    "SKU",
    "Codigo de Barras",
    "Nombre",
    "Marca",
    "Categoria",
    "Proveedor",
    "Ubicacion",
    "Precio Unitario",
    "Stock Actual",
    "Stock Minimo",
    "Unidad",
    "Estado",
  ];

  const rows = productos.map((p) => [
    p.sku,
    p.codigoBarras ?? "",
    p.nombre,
    p.marca ?? "",
    p.categoria.nombre,
    p.proveedor?.nombre ?? "",
    p.ubicacion ?? "",
    Number(p.precioUnitario).toFixed(2),
    Number(p.stockActual),
    Number(p.stockMinimo),
    p.unidadMedida.abreviatura,
    p.activo ? "Activo" : "Inactivo",
  ]);

  const csv = buildCsv(headers, rows);
  const dateTag = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inventario-${dateTag}.csv"`,
    },
  });
}
