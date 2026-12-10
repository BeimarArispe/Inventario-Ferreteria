import { prisma } from "@/lib/prisma";
import { NuevoComprobanteClient } from "@/components/inventario/nuevo-comprobante-client";

export const dynamic = "force-dynamic";

export default async function NuevoComprobantePage() {
  const productos = await prisma.producto.findMany({
    where: { activo: true },
    orderBy: { nombre: "asc" },
    select: {
      id: true,
      sku: true,
      codigoBarras: true,
      nombre: true,
      marca: true,
      imagenUrl: true,
      precioUnitario: true,
      stockActual: true,
      unidadMedida: {
        select: { abreviatura: true, permiteDecimales: true },
      },
    },
  });

  const options = productos.map((p) => ({
    id: p.id,
    sku: p.sku,
    codigoBarras: p.codigoBarras,
    nombre: p.nombre,
    marca: p.marca,
    imagenUrl: p.imagenUrl,
    precioUnitario: Number(p.precioUnitario),
    stockActual: Number(p.stockActual),
    unidadAbreviatura: p.unidadMedida.abreviatura,
    unidadPermiteDecimales: p.unidadMedida.permiteDecimales,
  }));

  return <NuevoComprobanteClient productos={options} />;
}
