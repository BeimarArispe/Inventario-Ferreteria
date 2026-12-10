import { z } from "zod";

export const categoriaSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80, "El nombre no puede superar 80 caracteres"),
  descripcion: z
    .string()
    .trim()
    .max(250, "La descripción no puede superar 250 caracteres")
    .optional()
    .or(z.literal("")),
});

export type CategoriaInput = z.infer<typeof categoriaSchema>;

export const unidadSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "El nombre no puede superar 50 caracteres"),
  abreviatura: z
    .string()
    .trim()
    .min(1, "La abreviatura es obligatoria")
    .max(12, "La abreviatura no puede superar 12 caracteres"),
  permiteDecimales: z.boolean(),
});

export type UnidadInput = z.infer<typeof unidadSchema>;

function hasAtMostDecimals(value: number, maxDecimals: number): boolean {
  const factor = Math.pow(10, maxDecimals);
  return Math.abs(Math.round(value * factor) - value * factor) < 1e-6;
}

export const productoBaseSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, "El SKU debe tener al menos 2 caracteres")
    .max(40, "El SKU no puede superar 40 caracteres")
    .transform((v) => v.toUpperCase()),
  codigoBarras: z
    .string()
    .trim()
    .max(60, "El código de barras no puede superar 60 caracteres")
    .optional()
    .or(z.literal("")),
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre es obligatorio")
    .max(140, "El nombre no puede superar 140 caracteres"),
  descripcion: z
    .string()
    .trim()
    .max(500, "La descripción no puede superar 500 caracteres")
    .optional()
    .or(z.literal("")),
  marca: z
    .string()
    .trim()
    .max(80, "La marca no puede superar 80 caracteres")
    .optional()
    .or(z.literal("")),
  ubicacion: z
    .string()
    .trim()
    .max(100, "La ubicación no puede superar 100 caracteres")
    .optional()
    .or(z.literal("")),
  imagenUrl: z
    .string()
    .trim()
    .max(500, "La ruta de la imagen es demasiado larga")
    .refine(
      (v) =>
        v === "" ||
        v.startsWith("/uploads/") ||
        /^https?:\/\/.+/i.test(v),
      "Ingresa una URL válida (http/https) o sube una imagen"
    )
    .optional()
    .or(z.literal("")),
  categoriaId: z.coerce
    .number({ invalid_type_error: "Selecciona una categoría válida" })
    .int()
    .positive("Selecciona una categoría"),
  unidadMedidaId: z.coerce
    .number({ invalid_type_error: "Selecciona una unidad de medida" })
    .int()
    .positive("Selecciona una unidad de medida"),
  proveedorId: z
    .union([z.coerce.number().int().positive(), z.literal(""), z.null()])
    .optional()
    .transform((v) => (typeof v === "number" ? v : null)),
  precioUnitario: z.coerce
    .number({ invalid_type_error: "Ingresa un precio válido" })
    .min(0, "El precio no puede ser negativo")
    .refine((v) => hasAtMostDecimals(v, 2), "El precio admite máximo 2 decimales"),
  stockActual: z.coerce
    .number({ invalid_type_error: "Ingresa una cantidad válida" })
    .min(0, "El stock actual no puede ser negativo"),
  stockMinimo: z.coerce
    .number({ invalid_type_error: "Ingresa una cantidad válida" })
    .min(0, "El stock mínimo no puede ser negativo"),
});

export function validateCantidadPorUnidad(
  value: number,
  permiteDecimales: boolean,
  campo: string
): string | null {
  if (!Number.isFinite(value) || value < 0) {
    return `${campo} no puede ser negativo`;
  }
  if (!permiteDecimales && !Number.isInteger(value)) {
    return `${campo} debe ser un número entero para esta unidad de medida`;
  }
  if (permiteDecimales && !hasAtMostDecimals(value, 3)) {
    return `${campo} admite máximo 3 decimales`;
  }
  return null;
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
