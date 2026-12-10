"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Search, Printer, Download } from "lucide-react";
import { formatMoney } from "@/lib/utils";

export interface ComprobanteListRow {
  id: number;
  numeroCorrelativo: string;
  fechaEmision: string;
  clienteNombre: string | null;
  total: number;
  estado: string;
  itemsCount: number;
}

export function ComprobantesClient({
  comprobantes,
}: {
  comprobantes: ComprobanteListRow[];
}) {
  const [query, setQuery] = useState("");
  const [estado, setEstado] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return comprobantes.filter((c) => {
      if (estado !== "all" && c.estado !== estado) return false;
      if (q) {
        const hay = `${c.numeroCorrelativo} ${c.clienteNombre ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [comprobantes, query, estado]);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("es-BO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Comprobantes / Notas de Venta
          </h1>
          <p className="text-sm text-slate-500">
            Historial de comprobantes emitidos ({filtered.length} registros)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/export/comprobantes"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Exportar CSV
          </a>
          <Link
            href="/comprobantes/nuevo"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-orange-600 px-3.5 text-sm font-medium text-white hover:bg-orange-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nuevo comprobante
          </Link>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por número (NV-000001) o cliente..."
              className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            aria-label="Filtrar por estado"
            className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          >
            <option value="all">Todos los estados</option>
            <option value="EMITIDO">Emitidos</option>
            <option value="ANULADO">Anulados</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Número</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3 text-right">Ítems</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-sm text-slate-500"
                >
                  {comprobantes.length === 0
                    ? "Aún no se han emitido comprobantes."
                    : "No hay comprobantes que coincidan con el filtro."}
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                    {c.numeroCorrelativo}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-slate-500">
                    {formatDate(c.fechaEmision)}
                  </td>
                  <td className="px-4 py-2.5 text-slate-800">
                    {c.clienteNombre || "Público general"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-600">
                    {c.itemsCount}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono tabular-nums font-medium text-slate-900">
                    {formatMoney(c.total)}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={
                        c.estado === "EMITIDO"
                          ? "rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                          : "rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700"
                      }
                    >
                      {c.estado === "EMITIDO" ? "Emitido" : "Anulado"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <Link
                      href={`/comprobantes/${c.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Ver / PDF
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
