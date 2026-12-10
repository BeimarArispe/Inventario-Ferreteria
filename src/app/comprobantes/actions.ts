"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  validateCantidadPorUnidad,
  type ActionResult,
} from "@/lib/validations/inventario";
import {
  anularComprobanteSchema,
  emitirComprobanteSchema,
  formatCorrelativo,
  round2,
  round3,
  type AnularComprobanteInput,
  type EmitirComprobanteInput,
} from "@/lib/validations/fase2";

export async function emitirComprobante(
  input: EmitirComprobanteInput
): Promise<ActionResult<{ id: number; numeroCorrelativo: string }>> {
  const parsed = emitirComprobanteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ||
        "Revisa los datos del comprobante.",
    };
  }

  const { clienteNombre, clienteDocumento, observaciones, items } = parsed.data;

  // Consolidar productos repetidos en una sola línea
  const consolidatedMap = new Map<number, number>();
  for (const item of items) {
    const prev = consolidatedMap.get(item.productoId) ?? 0;
    consolidatedMap.set(item.productoId, round3(prev + item.cantidad));
  }
  const consolidatedItems = Array.from(consolidatedMap.entries()).map(
    ([productoId, cantidad]) => ({ productoId, cantidad })
  );

  try {
    const created = await prisma.$transaction(async (tx) => {
      const productoIds = consolidatedItems.map((i) => i.productoId);
      const productosDb = await tx.producto.findMany({
        where: { id: { in: productoIds } },
        include: {
          unidadMedida: {
            select: { abreviatura: true, permiteDecimales: true },
          },
        },
      });

      const prodById = new Map(productosDb.map((p) => [p.id, p]));

      const detallesData: {
        productoId: number;
        nombreProductoSnapshot: string;
        unidadAbreviaturaSnapshot: string;
        cantidad: number;
        precioUnitarioSnapshot: number;
        subtotalLinea: number;
        stockAnterior: number;
        stockResultante: number;
      }[] = [];

      let totalGeneral = 0;

      for (const item of consolidatedItems) {
        const prod = prodById.get(item.productoId);
        if (!prod) {
          throw new Error("Uno de los productos seleccionados ya no existe.");
        }
        if (!prod.activo) {
          throw new Error(
            `El producto "${prod.nombre}" está inactivo y no puede incluirse en un comprobante.`
          );
        }

        const errQty = validateCantidadPorUnidad(
          item.cantidad,
          prod.unidadMedida.permiteDecimales,
          `La cantidad de "${prod.nombre}"`
        );
        if (errQty) {
          throw new Error(errQty);
        }

        const stockAnterior = Number(prod.stockActual);
        if (item.cantidad > stockAnterior) {
          throw new Error(
            `Stock insuficiente para "${prod.nombre}". Disponible: ${stockAnterior} ${prod.unidadMedida.abreviatura}.`
          );
        }

        const precioUnit = Number(prod.precioUnitario);
        const subtotalLinea = round2(item.cantidad * precioUnit);
        totalGeneral = round2(totalGeneral + subtotalLinea);

        detallesData.push({
          productoId: prod.id,
          nombreProductoSnapshot: prod.nombre,
          unidadAbreviaturaSnapshot: prod.unidadMedida.abreviatura,
          cantidad: item.cantidad,
          precioUnitarioSnapshot: precioUnit,
          subtotalLinea,
          stockAnterior,
          stockResultante: round3(stockAnterior - item.cantidad),
        });
      }

      // Generar correlativo secuencial único
      const ultimo = await tx.comprobante.findFirst({
        orderBy: { id: "desc" },
        select: { id: true },
      });
      const nextSeq = (ultimo?.id ?? 0) + 1;
      const numeroCorrelativo = formatCorrelativo(nextSeq);

      const comprobante = await tx.comprobante.create({
        data: {
          numeroCorrelativo,
          clienteNombre: clienteNombre || null,
          clienteDocumento: clienteDocumento || null,
          observaciones: observaciones || null,
          subtotal: totalGeneral,
          total: totalGeneral,
          estado: "EMITIDO",
          detalles: {
            create: detallesData.map((d) => ({
              productoId: d.productoId,
              nombreProductoSnapshot: d.nombreProductoSnapshot,
              unidadAbreviaturaSnapshot: d.unidadAbreviaturaSnapshot,
              cantidad: d.cantidad,
              precioUnitarioSnapshot: d.precioUnitarioSnapshot,
              subtotalLinea: d.subtotalLinea,
            })),
          },
        },
        select: { id: true, numeroCorrelativo: true },
      });

      // Descontar stock y registrar salidas en Kardex
      for (const d of detallesData) {
        await tx.producto.update({
          where: { id: d.productoId },
          data: { stockActual: d.stockResultante },
        });

        await tx.movimientoInventario.create({
          data: {
            productoId: d.productoId,
            comprobanteId: comprobante.id,
            tipo: "SALIDA",
            cantidad: d.cantidad,
            stockAnterior: d.stockAnterior,
            stockResultante: d.stockResultante,
            motivo: `Emisión comprobante ${comprobante.numeroCorrelativo}`,
            referencia: comprobante.numeroCorrelativo,
          },
        });
      }

      return comprobante;
    });

    revalidatePath("/comprobantes");
    revalidatePath("/productos");
    revalidatePath("/movimientos");
    revalidatePath("/");
    return { ok: true, data: created };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "No se pudo emitir el comprobante.",
    };
  }
}

export async function anularComprobante(
  input: AnularComprobanteInput
): Promise<ActionResult> {
  const parsed = anularComprobanteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ||
        "Debes indicar un motivo válido de anulación.",
    };
  }

  const { comprobanteId, motivoAnulacion } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const comp = await tx.comprobante.findUnique({
        where: { id: comprobanteId },
        include: { detalles: true },
      });

      if (!comp) {
        throw new Error("El comprobante no existe.");
      }
      if (comp.estado === "ANULADO") {
        throw new Error("Este comprobante ya fue anulado anteriormente.");
      }

      await tx.comprobante.update({
        where: { id: comprobanteId },
        data: {
          estado: "ANULADO",
          motivoAnulacion,
          anuladoEn: new Date(),
        },
      });

      for (const det of comp.detalles) {
        const prod = await tx.producto.findUniqueOrThrow({
          where: { id: det.productoId },
          select: { stockActual: true },
        });

        const stockAnterior = Number(prod.stockActual);
        const cantidadDevuelta = Number(det.cantidad);
        const stockResultante = round3(stockAnterior + cantidadDevuelta);

        await tx.producto.update({
          where: { id: det.productoId },
          data: { stockActual: stockResultante },
        });

        await tx.movimientoInventario.create({
          data: {
            productoId: det.productoId,
            comprobanteId: comp.id,
            tipo: "ENTRADA",
            cantidad: cantidadDevuelta,
            stockAnterior,
            stockResultante,
            motivo: `Anulación ${comp.numeroCorrelativo}: ${motivoAnulacion}`,
            referencia: comp.numeroCorrelativo,
          },
        });
      }
    });

    revalidatePath("/comprobantes");
    revalidatePath(`/comprobantes/${comprobanteId}`);
    revalidatePath("/productos");
    revalidatePath("/movimientos");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "No se pudo anular el comprobante.",
    };
  }
}
