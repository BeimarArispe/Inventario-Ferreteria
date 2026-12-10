"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  validateCantidadPorUnidad,
  type ActionResult,
} from "@/lib/validations/inventario";
import {
  movimientoSchema,
  round3,
  type MovimientoInput,
} from "@/lib/validations/fase2";

export async function registrarMovimiento(
  input: MovimientoInput
): Promise<ActionResult> {
  const parsed = movimientoSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "general");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Revisa los campos marcados.",
      fieldErrors,
    };
  }

  const { productoId, tipo, cantidad, motivo, referencia } = parsed.data;

  const producto = await prisma.producto.findUnique({
    where: { id: productoId },
    include: {
      unidadMedida: {
        select: { abreviatura: true, permiteDecimales: true },
      },
    },
  });

  if (!producto) {
    return { ok: false, error: "El producto seleccionado no existe." };
  }

  const errCantidad = validateCantidadPorUnidad(
    cantidad,
    producto.unidadMedida.permiteDecimales,
    tipo === "AJUSTE" ? "El nuevo stock contado" : "La cantidad"
  );
  if (errCantidad) {
    return {
      ok: false,
      error: errCantidad,
      fieldErrors: { cantidad: errCantidad },
    };
  }

  if ((tipo === "ENTRADA" || tipo === "SALIDA") && cantidad <= 0) {
    return {
      ok: false,
      error: "La cantidad debe ser mayor a 0.",
      fieldErrors: { cantidad: "La cantidad debe ser mayor a 0" },
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const fresh = await tx.producto.findUniqueOrThrow({
        where: { id: productoId },
        select: { stockActual: true, nombre: true },
      });

      const stockAnterior = Number(fresh.stockActual);
      let stockResultante = stockAnterior;
      let cantidadRegistrada = cantidad;

      if (tipo === "ENTRADA") {
        stockResultante = round3(stockAnterior + cantidad);
      } else if (tipo === "SALIDA") {
        if (cantidad > stockAnterior) {
          throw new Error(
            `Stock insuficiente. Disponible: ${stockAnterior} ${producto.unidadMedida.abreviatura}.`
          );
        }
        stockResultante = round3(stockAnterior - cantidad);
      } else if (tipo === "AJUSTE") {
        stockResultante = round3(cantidad);
        const diferencia = round3(Math.abs(stockResultante - stockAnterior));
        if (diferencia === 0) {
          throw new Error(
            "El nuevo stock es igual al stock actual; no hay diferencia para ajustar."
          );
        }
        cantidadRegistrada = diferencia;
      }

      await tx.producto.update({
        where: { id: productoId },
        data: { stockActual: stockResultante },
      });

      await tx.movimientoInventario.create({
        data: {
          productoId,
          tipo,
          cantidad: cantidadRegistrada,
          stockAnterior,
          stockResultante,
          motivo,
          referencia: referencia || null,
        },
      });
    });
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "No se pudo registrar el movimiento.",
    };
  }

  revalidatePath("/movimientos");
  revalidatePath("/productos");
  revalidatePath("/");
  return { ok: true };
}
