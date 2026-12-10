import { prisma } from "@/lib/prisma";
import { ProductoForm } from "@/components/inventario/producto-form";

export const dynamic = "force-dynamic";

export default async function NuevoProductoPage() {
  const [categorias, unidades, proveedores] = await Promise.all([
    prisma.categoria.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true, activo: true },
    }),
    prisma.unidadMedida.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      select: {
        id: true,
        nombre: true,
        abreviatura: true,
        permiteDecimales: true,
        activo: true,
      },
    }),
    prisma.proveedor.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true, activo: true },
    }),
  ]);

  return (
    <ProductoForm
      categorias={categorias}
      unidades={unidades}
      proveedores={proveedores}
    />
  );
}
