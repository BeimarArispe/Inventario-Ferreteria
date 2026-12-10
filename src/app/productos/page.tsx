import { prisma } from "@/lib/prisma";
import { ProductosClient } from "@/components/inventario/productos-client";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const [productos, categorias] = await Promise.all([
    prisma.producto.findMany({
      orderBy: [{ activo: "desc" }, { nombre: "asc" }],
      include: {
        categoria: { select: { id: true, nombre: true } },
        unidadMedida: {
          select: { abreviatura: true, permiteDecimales: true },
        },
      },
    }),
    prisma.categoria.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true },
    }),
  ]);

  const rows = productos.map((p) => ({
    id: p.id,
    sku: p.sku,
    codigoBarras: p.codigoBarras,
    nombre: p.nombre,
    marca: p.marca,
    ubicacion: p.ubicacion,
    imagenUrl: p.imagenUrl,
    precioUnitario: Number(p.precioUnitario),
    stockActual: Number(p.stockActual),
    stockMinimo: Number(p.stockMinimo),
    activo: p.activo,
    categoriaId: p.categoria.id,
    categoriaNombre: p.categoria.nombre,
    unidadAbreviatura: p.unidadMedida.abreviatura,
    unidadPermiteDecimales: p.unidadMedida.permiteDecimales,
  }));

  return <ProductosClient productos={rows} categorias={categorias} />;
}
