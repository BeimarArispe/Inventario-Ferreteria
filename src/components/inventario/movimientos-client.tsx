"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Plus, X, ArrowDownLeft, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { formatQuantity } from "@/lib/utils";
import { ProductThumbnail } from "@/components/inventario/product-thumbnail";
import { registrarMovimiento } from "@/app/movimientos/actions";
import type { TipoMovimiento } from "@/lib/validations/fase2";

export interface MovimientoRow {
  id: number;
  tipo: string;
  cantidad: number;
  stockAnterior: number;
  stockResultante: number;
  motivo: string;
  referencia: string | null;
  creadoEn: string;
  productoId: number;
  productoSku: string;
  productoNombre: string;
  productoImagenUrl: string | null;
  unidadAbreviatura: string;
  unidadPermiteDecimales: boolean;
  comprobanteId: number | null;
  comprobanteNumero: string | null;
}

export interface ProductoMovimientoOption {
  id: number;
  sku: string;
  nombre: string;
  stockActual: number;
  unidadAbreviatura: string;
  unidadPermiteDecimales: boolean;
}

export function MovimientosClient({
  movimientos,
  productos,
}: {
  movimientos: MovimientoRow[];
  productos: ProductoMovimientoOption[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [filterProducto, setFilterProducto] = useState("all");
  const [filterTipo, setFilterTipo] = useState("all");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  // Estado del formulario modal
  const [productoId, setProductoId] = useState(
    String(productos[0]?.id ?? "")
  );
  const [tipo, setTipo] = useState<TipoMovimiento>("ENTRADA");
  const [cantidad, setCantidad] = useState("");
  const [motivo, setMotivo] = useState("");
  const [referencia, setReferencia] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  const selectedProd = productos.find((p) => String(p.id) === productoId);
  const parsedQty = Number(cantidad);
  const hasValidQty = cantidad.trim() !== "" && Number.isFinite(parsedQty) && parsedQty >= 0;

  let previewResultante: number | null = null;
  if (selectedProd && hasValidQty) {
    if (tipo === "ENTRADA") {
      previewResultante = selectedProd.stockActual + parsedQty;
    } else if (tipo === "SALIDA") {
      previewResultante = selectedProd.stockActual - parsedQty;
    } else {
      previewResultante = parsedQty;
    }
  }

  const filtered = useMemo(() => {
    return movimientos.filter((m) => {
      if (filterProducto !== "all" && String(m.productoId) !== filterProducto) {
        return false;
      }
      if (filterTipo !== "all" && m.tipo !== filterTipo) {
        return false;
      }
      if (fechaDesde) {
        const d = m.creadoEn.slice(0, 10);
        if (d < fechaDesde) return false;
      }
      if (fechaHasta) {
        const d = m.creadoEn.slice(0, 10);
        if (d > fechaHasta) return false;
      }
      return true;
    });
  }, [movimientos, filterProducto, filterTipo, fechaDesde, fechaHasta]);

  const openModal = () => {
    setError(null);
    setFieldErrors({});
    setCantidad("");
    setMotivo("");
    setReferencia("");
    setTipo("ENTRADA");
    if (!productoId && productos[0]) {
      setProductoId(String(productos[0].id));
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const res = await registrarMovimiento({
        productoId: Number(productoId),
        tipo,
        cantidad: Number(cantidad),
        motivo,
        referencia,
      });

      if (!res.ok) {
        setError(res.error);
        setFieldErrors(res.fieldErrors ?? {});
        return;
      }

      setModalOpen(false);
    });
  };

  const renderTipoBadge = (t: string) => {
    if (t === "ENTRADA") {
      return (
        <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
          <ArrowDownLeft className="h-3 w-3" />
          Entrada
        </span>
      );
    }
    if (t === "SALIDA") {
      return (
        <span className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
          <ArrowUpRight className="h-3 w-3" />
          Salida
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
        <SlidersHorizontal className="h-3 w-3" />
        Ajuste
      </span>
    );
  };

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString("es-BO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Movimientos (Kardex)
          </h1>
          <p className="text-sm text-slate-500">
            Historial auditable de entradas, salidas, ajustes y comprobantes (
            {filtered.length} registros)
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          disabled={productos.length === 0}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-orange-600 px-3.5 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Registrar movimiento
        </button>
      </div>

      {/* Filtros */}
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={filterProducto}
            onChange={(e) => setFilterProducto(e.target.value)}
            aria-label="Filtrar por producto"
            className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          >
            <option value="all">Todos los productos</option>
            {productos.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.sku} — {p.nombre}
              </option>
            ))}
          </select>

          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            aria-label="Filtrar por tipo"
            className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          >
            <option value="all">Todos los tipos</option>
            <option value="ENTRADA">Entradas</option>
            <option value="SALIDA">Salidas</option>
            <option value="AJUSTE">Ajustes</option>
          </select>

          <input
            type="date"
            value={fechaDesde}
            onChange={(e) => setFechaDesde(e.target.value)}
            aria-label="Fecha desde"
            className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />

          <input
            type="date"
            value={fechaHasta}
            onChange={(e) => setFechaHasta(e.target.value)}
            aria-label="Fecha hasta"
            className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Tabla Kardex */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3 text-right">Cantidad</th>
              <th className="px-4 py-3 text-right">Stock Ant. → Nuevo</th>
              <th className="px-4 py-3">Motivo / Referencia</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-sm text-slate-500"
                >
                  No hay movimientos registrados con los filtros actuales.
                </td>
              </tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-slate-500">
                    {formatDateTime(m.creadoEn)}
                  </td>
                  <td className="px-4 py-2.5">{renderTipoBadge(m.tipo)}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <ProductThumbnail
                        src={m.productoImagenUrl}
                        alt={m.productoNombre}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">
                          {m.productoNombre}
                        </p>
                        <p className="font-mono text-xs text-slate-500">
                          {m.productoSku}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono tabular-nums font-medium text-slate-900">
                    {formatQuantity(m.cantidad, m.unidadPermiteDecimales)}{" "}
                    <span className="font-normal text-slate-500">
                      {m.unidadAbreviatura}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600">
                    {formatQuantity(m.stockAnterior, m.unidadPermiteDecimales)} →{" "}
                    <strong className="text-slate-900">
                      {formatQuantity(
                        m.stockResultante,
                        m.unidadPermiteDecimales
                      )}
                    </strong>{" "}
                    {m.unidadAbreviatura}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    <p>{m.motivo}</p>
                    {m.comprobanteId && m.comprobanteNumero && (
                      <Link
                        href={`/comprobantes/${m.comprobanteId}`}
                        className="mt-0.5 inline-block font-mono text-orange-700 hover:underline"
                      >
                        Ver {m.comprobanteNumero}
                      </Link>
                    )}
                    {!m.comprobanteId && m.referencia && (
                      <p className="font-mono text-[11px] text-slate-400">
                        Ref: {m.referencia}
                      </p>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal registrar movimiento */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold text-slate-900">
                Registrar movimiento de inventario
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Tipo de movimiento <span className="text-red-600">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["ENTRADA", "SALIDA", "AJUSTE"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTipo(t)}
                      className={
                        tipo === t
                          ? "h-9 rounded-md border border-orange-600 bg-orange-50 text-xs font-semibold text-orange-700"
                          : "h-9 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                      }
                    >
                      {t === "ENTRADA"
                        ? "Entrada"
                        : t === "SALIDA"
                          ? "Salida"
                          : "Ajuste físico"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="mov-producto"
                  className="block text-xs font-medium text-slate-700"
                >
                  Producto <span className="text-red-600">*</span>
                </label>
                <select
                  id="mov-producto"
                  required
                  value={productoId}
                  onChange={(e) => setProductoId(e.target.value)}
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                >
                  {productos.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.sku} — {p.nombre} (Stock:{" "}
                      {formatQuantity(p.stockActual, p.unidadPermiteDecimales)}{" "}
                      {p.unidadAbreviatura})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="mov-cantidad"
                    className="block text-xs font-medium text-slate-700"
                  >
                    {tipo === "AJUSTE"
                      ? "Nuevo stock contado"
                      : "Cantidad"}{" "}
                    {selectedProd ? `(${selectedProd.unidadAbreviatura})` : ""}{" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="mov-cantidad"
                    type="number"
                    required
                    min={tipo === "AJUSTE" ? "0" : "0.001"}
                    step={
                      selectedProd?.unidadPermiteDecimales ? "0.001" : "1"
                    }
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    placeholder={tipo === "AJUSTE" ? "Stock real" : "0"}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  {fieldErrors.cantidad && (
                    <p className="text-xs text-red-600">
                      {fieldErrors.cantidad}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="mov-ref"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Referencia (opcional)
                  </label>
                  <input
                    id="mov-ref"
                    type="text"
                    value={referencia}
                    onChange={(e) => setReferencia(e.target.value)}
                    placeholder="Ej. Remisión #104"
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              {selectedProd && previewResultante !== null && (
                <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                  <span className="text-slate-600">Resultado estimado:</span>
                  <span
                    className={
                      previewResultante < 0
                        ? "font-mono font-semibold text-red-700"
                        : "font-mono font-semibold text-slate-900"
                    }
                  >
                    {formatQuantity(
                      selectedProd.stockActual,
                      selectedProd.unidadPermiteDecimales
                    )}{" "}
                    →{" "}
                    {formatQuantity(
                      previewResultante,
                      selectedProd.unidadPermiteDecimales
                    )}{" "}
                    {selectedProd.unidadAbreviatura}
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="mov-motivo"
                  className="block text-xs font-medium text-slate-700"
                >
                  Motivo <span className="text-red-600">*</span>
                </label>
                <input
                  id="mov-motivo"
                  type="text"
                  required
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder={
                    tipo === "ENTRADA"
                      ? "Ej. Reposición de proveedor"
                      : tipo === "SALIDA"
                        ? "Ej. Uso interno o material dañado"
                        : "Ej. Conteo físico mensual"
                  }
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                {fieldErrors.motivo && (
                  <p className="text-xs text-red-600">{fieldErrors.motivo}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="h-9 rounded-md bg-orange-600 px-4 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  {isPending ? "Registrando..." : "Guardar movimiento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
