import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductoForm } from "@/components/inventario/producto-form";

export const dynamic = "force-dynamic";

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [producto, categorias, unidades, proveedores] = await Promise.all([
    prisma.producto.findUnique({ where: { id: numericId } }),
    prisma.categoria.findMany({
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true, activo: true },
    }),
    prisma.unidadMedida.findMany({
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
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true, activo: true },
    }),
  ]);

  if (!producto) {
    notFound();
  }

  const visibleCategorias = categorias.filter(
    (c) => c.activo || c.id === producto.categoriaId
  );
  const visibleUnidades = unidades.filter(
    (u) => u.activo || u.id === producto.unidadMedidaId
  );
  const visibleProveedores = proveedores.filter(
    (p) => p.activo || p.id === producto.proveedorId
  );

  return (
    <ProductoForm
      categorias={visibleCategorias}
      unidades={visibleUnidades}
      proveedores={visibleProveedores}
      initial={{
        id: producto.id,
        sku: producto.sku,
        codigoBarras: producto.codigoBarras ?? "",
        nombre: producto.nombre,
        descripcion: producto.descripcion ?? "",
        marca: producto.marca ?? "",
        ubicacion: producto.ubicacion ?? "",
        imagenUrl: producto.imagenUrl ?? "",
        categoriaId: producto.categoriaId,
        unidadMedidaId: producto.unidadMedidaId,
        proveedorId: producto.proveedorId,
        precioUnitario: Number(producto.precioUnitario).toFixed(2),
        stockActual: String(Number(producto.stockActual)),
        stockMinimo: String(Number(producto.stockMinimo)),
      }}
    />
  );
}
