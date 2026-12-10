import { prisma } from "@/lib/prisma";
import { MovimientosClient } from "@/components/inventario/movimientos-client";

export const dynamic = "force-dynamic";

export default async function MovimientosPage() {
  const [movimientos, productos] = await Promise.all([
    prisma.movimientoInventario.findMany({
      orderBy: { creadoEn: "desc" },
      take: 200,
      include: {
        producto: {
          select: {
            id: true,
            sku: true,
            nombre: true,
            imagenUrl: true,
            unidadMedida: {
              select: { abreviatura: true, permiteDecimales: true },
            },
          },
        },
        comprobante: {
          select: { id: true, numeroCorrelativo: true },
        },
      },
    }),
    prisma.producto.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      select: {
        id: true,
        sku: true,
        nombre: true,
        stockActual: true,
        unidadMedida: {
          select: { abreviatura: true, permiteDecimales: true },
        },
      },
    }),
  ]);

  const movRows = movimientos.map((m) => ({
    id: m.id,
    tipo: m.tipo,
    cantidad: Number(m.cantidad),
    stockAnterior: Number(m.stockAnterior),
    stockResultante: Number(m.stockResultante),
    motivo: m.motivo,
    referencia: m.referencia,
    creadoEn: m.creadoEn.toISOString(),
    productoId: m.producto.id,
    productoSku: m.producto.sku,
    productoNombre: m.producto.nombre,
    productoImagenUrl: m.producto.imagenUrl,
    unidadAbreviatura: m.producto.unidadMedida.abreviatura,
    unidadPermiteDecimales: m.producto.unidadMedida.permiteDecimales,
    comprobanteId: m.comprobante?.id ?? null,
    comprobanteNumero: m.comprobante?.numeroCorrelativo ?? null,
  }));

  const prodOptions = productos.map((p) => ({
    id: p.id,
    sku: p.sku,
    nombre: p.nombre,
    stockActual: Number(p.stockActual),
    unidadAbreviatura: p.unidadMedida.abreviatura,
    unidadPermiteDecimales: p.unidadMedida.permiteDecimales,
  }));

  return (
    <MovimientosClient movimientos={movRows} productos={prodOptions} />
  );
}
