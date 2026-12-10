import { z } from "zod";

export const TIPOS_MOVIMIENTO = ["ENTRADA", "SALIDA", "AJUSTE"] as const;
export type TipoMovimiento = (typeof TIPOS_MOVIMIENTO)[number];

export const ESTADOS_COMPROBANTE = ["EMITIDO", "ANULADO"] as const;
export type EstadoComprobante = (typeof ESTADOS_COMPROBANTE)[number];

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round3(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function formatCorrelativo(seq: number): string {
  return `NV-${String(seq).padStart(6, "0")}`;
}

export const movimientoSchema = z.object({
  productoId: z.coerce
    .number({ invalid_type_error: "Selecciona un producto" })
    .int()
    .positive("Selecciona un producto"),
  tipo: z.enum(TIPOS_MOVIMIENTO, {
    errorMap: () => ({ message: "Tipo de movimiento inválido" }),
  }),
  cantidad: z.coerce
    .number({ invalid_type_error: "Ingresa una cantidad válida" })
    .min(0, "La cantidad no puede ser negativa"),
  motivo: z
    .string()
    .trim()
    .min(3, "Ingresa un motivo de al menos 3 caracteres")
    .max(200, "El motivo no puede superar 200 caracteres"),
  referencia: z
    .string()
    .trim()
    .max(80, "La referencia no puede superar 80 caracteres")
    .optional()
    .or(z.literal("")),
});

export type MovimientoInput = z.infer<typeof movimientoSchema>;

export const comprobanteItemSchema = z.object({
  productoId: z.coerce.number().int().positive(),
  cantidad: z.coerce
    .number({ invalid_type_error: "Cantidad inválida" })
    .positive("La cantidad debe ser mayor a 0"),
});

export const emitirComprobanteSchema = z.object({
  clienteNombre: z
    .string()
    .trim()
    .max(120, "El nombre del cliente no puede superar 120 caracteres")
    .optional()
    .or(z.literal("")),
  clienteDocumento: z
    .string()
    .trim()
    .max(50, "El documento/teléfono no puede superar 50 caracteres")
    .optional()
    .or(z.literal("")),
  observaciones: z
    .string()
    .trim()
    .max(300, "Las observaciones no pueden superar 300 caracteres")
    .optional()
    .or(z.literal("")),
  items: z
    .array(comprobanteItemSchema)
    .min(1, "Agrega al menos un producto al comprobante"),
});

export type EmitirComprobanteInput = z.infer<typeof emitirComprobanteSchema>;

export const anularComprobanteSchema = z.object({
  comprobanteId: z.coerce.number().int().positive(),
  motivoAnulacion: z
    .string()
    .trim()
    .min(4, "Indica el motivo de anulación (mínimo 4 caracteres)")
    .max(250, "El motivo no puede superar 250 caracteres"),
});

export type AnularComprobanteInput = z.infer<typeof anularComprobanteSchema>;
