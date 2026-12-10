"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  productoBaseSchema,
  validateCantidadPorUnidad,
  type ActionResult,
} from "@/lib/validations/inventario";

export interface ProductoFormPayload {
  sku: string;
  codigoBarras?: string;
  nombre: string;
  descripcion?: string;
  marca?: string;
  ubicacion?: string;
  imagenUrl?: string;
  categoriaId: number | string;
  unidadMedidaId: number | string;
  proveedorId?: number | string | null;
  precioUnitario: number | string;
  stockActual: number | string;
  stockMinimo: number | string;
}

async function validateProductoPayload(
  input: ProductoFormPayload,
  excludeId?: number
) {
  const parsed = productoBaseSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false as const,
      error: "Revisa los campos marcados antes de guardar.",
      fieldErrors,
    };
  }

  const data = parsed.data;
  const fieldErrors: Record<string, string> = {};

  const [categoria, unidad] = await Promise.all([
    prisma.categoria.findUnique({ where: { id: data.categoriaId } }),
    prisma.unidadMedida.findUnique({ where: { id: data.unidadMedidaId } }),
  ]);

  if (!categoria) {
    fieldErrors.categoriaId = "La categoría seleccionada no existe";
  }
  if (!unidad) {
    fieldErrors.unidadMedidaId = "La unidad de medida seleccionada no existe";
  }

  if (unidad) {
    const errActual = validateCantidadPorUnidad(
      data.stockActual,
      unidad.permiteDecimales,
      "El stock actual"
    );
    if (errActual) fieldErrors.stockActual = errActual;

    const errMinimo = validateCantidadPorUnidad(
      data.stockMinimo,
      unidad.permiteDecimales,
      "El stock mínimo"
    );
    if (errMinimo) fieldErrors.stockMinimo = errMinimo;
  }

  const existingSku = await prisma.producto.findUnique({
    where: { sku: data.sku },
    select: { id: true },
  });
  if (existingSku && existingSku.id !== excludeId) {
    fieldErrors.sku = "Ya existe un producto con este SKU";
  }

  const codigoBarrasClean = data.codigoBarras ? data.codigoBarras : null;
  if (codigoBarrasClean) {
    const existingBarcode = await prisma.producto.findUnique({
      where: { codigoBarras: codigoBarrasClean },
      select: { id: true },
    });
    if (existingBarcode && existingBarcode.id !== excludeId) {
      fieldErrors.codigoBarras =
        "Ya existe un producto con este código de barras";
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false as const,
      error: "No se pudo guardar. Corrige los campos con error.",
      fieldErrors,
    };
  }

  return {
    ok: true as const,
    data: {
      sku: data.sku,
      codigoBarras: codigoBarrasClean,
      nombre: data.nombre,
      descripcion: data.descripcion || null,
      marca: data.marca || null,
      ubicacion: data.ubicacion || null,
      imagenUrl: data.imagenUrl || null,
      categoriaId: data.categoriaId,
      unidadMedidaId: data.unidadMedidaId,
      proveedorId: data.proveedorId ?? null,
      precioUnitario: data.precioUnitario,
      stockActual: data.stockActual,
      stockMinimo: data.stockMinimo,
    },
  };
}

export async function createProducto(
  input: ProductoFormPayload
): Promise<ActionResult<{ id: number }>> {
  const validation = await validateProductoPayload(input);
  if (!validation.ok) return validation;

  const created = await prisma.$transaction(async (tx) => {
    const prod = await tx.producto.create({
      data: validation.data,
      select: { id: true },
    });

    if (validation.data.stockActual > 0) {
      await tx.movimientoInventario.create({
        data: {
          productoId: prod.id,
          tipo: "ENTRADA",
          cantidad: validation.data.stockActual,
          stockAnterior: 0,
          stockResultante: validation.data.stockActual,
          motivo: "Stock inicial al registrar producto",
        },
      });
    }

    return prod;
  });

  revalidatePath("/productos");
  revalidatePath("/movimientos");
  revalidatePath("/");
  return { ok: true, data: { id: created.id } };
}

export async function updateProducto(
  id: number,
  input: ProductoFormPayload
): Promise<ActionResult> {
  const validation = await validateProductoPayload(input, id);
  if (!validation.ok) return validation;

  const { stockActual: _ignoredStock, ...updatableData } = validation.data;
  void _ignoredStock;

  await prisma.producto.update({
    where: { id },
    data: updatableData,
  });

  revalidatePath("/productos");
  revalidatePath(`/productos/${id}/editar`);
  revalidatePath("/");
  return { ok: true };
}

export async function toggleProductoActivo(
  id: number,
  activo: boolean
): Promise<ActionResult> {
  await prisma.producto.update({
    where: { id },
    data: { activo },
  });

  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}
