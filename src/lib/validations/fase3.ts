import { z } from "zod";

export const ROLES_USUARIO = ["ADMIN", "ALMACENERO", "CONSULTA"] as const;

export const proveedorSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(120, "El nombre no puede superar 120 caracteres"),
  telefono: z
    .string()
    .trim()
    .max(40, "El teléfono no puede superar 40 caracteres")
    .optional()
    .or(z.literal("")),
  correo: z
    .string()
    .trim()
    .email("Ingresa un correo válido")
    .max(120, "El correo es demasiado largo")
    .optional()
    .or(z.literal("")),
  notas: z
    .string()
    .trim()
    .max(300, "Las notas no pueden superar 300 caracteres")
    .optional()
    .or(z.literal("")),
});

export type ProveedorInput = z.infer<typeof proveedorSchema>;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo válido"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export const usuarioCreateSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80, "El nombre es demasiado largo"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo válido")
    .max(120, "El correo es demasiado largo"),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .max(100, "La contraseña es demasiado larga"),
  rol: z.enum(ROLES_USUARIO),
});

export const usuarioUpdateSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80, "El nombre es demasiado largo"),
  rol: z.enum(ROLES_USUARIO),
  password: z
    .string()
    .min(6, "La nueva contraseña debe tener al menos 6 caracteres")
    .max(100, "La contraseña es demasiado larga")
    .optional()
    .or(z.literal("")),
});

export type UsuarioCreateInput = z.infer<typeof usuarioCreateSchema>;
export type UsuarioUpdateInput = z.infer<typeof usuarioUpdateSchema>;
