"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, Printer, Ban, Plus, X } from "lucide-react";
import { formatMoney, STORE_NAME } from "@/lib/utils";
import { anularComprobante } from "@/app/comprobantes/actions";

export interface ComprobanteDetailData {
  id: number;
  numeroCorrelativo: string;
  fechaEmision: string;
  clienteNombre: string | null;
  clienteDocumento: string | null;
  subtotal: number;
  total: number;
  estado: string;
  observaciones: string | null;
  motivoAnulacion: string | null;
  anuladoEn: string | null;
  detalles: {
    id: number;
    nombreProductoSnapshot: string;
    unidadAbreviaturaSnapshot: string;
    cantidad: number;
    precioUnitarioSnapshot: number;
    subtotalLinea: number;
  }[];
}

export function ComprobanteDetalleClient({
  comprobante,
}: {
  comprobante: ComprobanteDetailData;
}) {
  const [anularOpen, setAnularOpen] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isAnulado = comprobante.estado === "ANULADO";

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("es-BO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const handlePrint = () => {
    window.print();
  };

  const handleAnular = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await anularComprobante({
        comprobanteId: comprobante.id,
        motivoAnulacion: motivo,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setAnularOpen(false);
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Barra de acciones (oculta al imprimir) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <Link
          href="/comprobantes"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al historial
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orange-600 px-3.5 text-sm font-medium text-white hover:bg-orange-700"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </button>

          {!isAnulado && (
            <button
              type="button"
              onClick={() => {
                setMotivo("");
                setError(null);
                setAnularOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              <Ban className="h-4 w-4" />
              Anular
            </button>
          )}

          <Link
            href="/comprobantes/nuevo"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            Nuevo
          </Link>
        </div>
      </div>

      {/* Documento imprimible */}
      <article className="relative rounded-lg border border-slate-200 bg-white p-6 sm:p-8 print:rounded-none print:border-0 print:p-0">
        {isAnulado && (
          <div className="mb-5 rounded-md border-2 border-red-600 bg-red-50 px-4 py-2.5 text-center print:bg-white">
            <p className="font-mono text-base font-bold uppercase tracking-widest text-red-700">
              COMPROBANTE ANULADO
            </p>
            {comprobante.motivoAnulacion && (
              <p className="mt-0.5 text-xs text-red-700">
                Motivo: {comprobante.motivoAnulacion}
                {comprobante.anuladoEn
                  ? ` · ${formatDate(comprobante.anuladoEn)}`
                  : ""}
              </p>
            )}
          </div>
        )}

        {/* Encabezado */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              {STORE_NAME}
            </h1>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Nota de Venta / Comprobante Interno
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-mono text-lg font-bold text-slate-900">
              {comprobante.numeroCorrelativo}
            </p>
            <p className="font-mono text-xs text-slate-500">
              {formatDate(comprobante.fechaEmision)}
            </p>
          </div>
        </header>

        {/* Datos del cliente */}
        <section className="grid grid-cols-1 gap-2 border-b border-slate-200 py-4 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs uppercase tracking-wide text-slate-500">
              Cliente:{" "}
            </span>
            <span className="font-medium text-slate-900">
              {comprobante.clienteNombre || "Público general"}
            </span>
          </div>
          {comprobante.clienteDocumento && (
            <div className="sm:text-right">
              <span className="text-xs uppercase tracking-wide text-slate-500">
                Doc. / Tel.:{" "}
              </span>
              <span className="font-mono text-slate-800">
                {comprobante.clienteDocumento}
              </span>
            </div>
          )}
        </section>

        {/* Tabla de ítems */}
        <section className="py-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="py-2 pr-3">Cant.</th>
                <th className="py-2 pr-3">Unidad</th>
                <th className="py-2 pr-3">Descripción</th>
                <th className="py-2 pr-3 text-right">P. Unit.</th>
                <th className="py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {comprobante.detalles.map((d) => (
                <tr key={d.id}>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-900">
                    {d.cantidad}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-xs text-slate-600">
                    {d.unidadAbreviaturaSnapshot}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-900">
                    {d.nombreProductoSnapshot}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                    {formatMoney(d.precioUnitarioSnapshot)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 text-right font-mono tabular-nums font-medium text-slate-900">
                    {formatMoney(d.subtotalLinea)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Totales */}
        <section className="flex flex-col items-end border-t border-slate-300 pt-4">
          <div className="flex w-full max-w-xs items-baseline justify-between">
            <span className="text-sm font-semibold uppercase tracking-wide text-slate-700">
              Total
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-slate-900">
              {formatMoney(comprobante.total)}
            </span>
          </div>
        </section>

        {/* Observaciones y pie */}
        <footer className="mt-6 space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
          {comprobante.observaciones && (
            <p className="text-slate-700">
              <strong>Observaciones:</strong> {comprobante.observaciones}
            </p>
          )}
          <p className="text-center text-[11px] text-slate-400">
            Documento interno de control de inventario y entrega — Sin validez
            fiscal.
          </p>
        </footer>
      </article>

      {/* Modal de anulación */}
      {anularOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 print:hidden">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold text-slate-900">
                Anular {comprobante.numeroCorrelativo}
              </h2>
              <button
                type="button"
                onClick={() => setAnularOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAnular} className="space-y-4 px-5 py-4">
              <p className="text-xs text-slate-600">
                Esta acción marcará el comprobante como{" "}
                <strong>ANULADO</strong> y devolverá automáticamente todas las
                cantidades al stock del inventario registrando el movimiento en
                el Kardex.
              </p>

              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="motivo-anulacion"
                  className="block text-xs font-medium text-slate-700"
                >
                  Motivo de anulación <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="motivo-anulacion"
                  rows={3}
                  required
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej. Error en cantidad registrada o devolución total"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setAnularOpen(false)}
                  className="h-9 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isPending ? "Anulando..." : "Confirmar anulación"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
