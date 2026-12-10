import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STORE_NAME =
  process.env.NEXT_PUBLIC_STORE_NAME || "Ferretería El Almacén";

export const CURRENCY_SYMBOL =
  process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "Bs.";

export function formatMoney(value: number | string): string {
  const num = typeof value === "string" ? Number(value) : value;
  return `${CURRENCY_SYMBOL} ${num.toLocaleString("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatQuantity(
  value: number | string,
  permiteDecimales: boolean
): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (!permiteDecimales) {
    return Math.trunc(num).toLocaleString("es-BO");
  }
  return num.toLocaleString("es-BO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

export type StockStatus = "agotado" | "bajo" | "normal";

export function getStockStatus(
  stockActual: number,
  stockMinimo: number
): StockStatus {
  if (stockActual <= 0) return "agotado";
  if (stockActual <= stockMinimo) return "bajo";
  return "normal";
}
