"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ArrowLeft, Plus, Search, Trash2 } from "lucide-react";
import { formatMoney, formatQuantity } from "@/lib/utils";
import { ProductThumbnail } from "@/components/inventario/product-thumbnail";
import { round2 } from "@/lib/validations/fase2";
import { emitirComprobante } from "@/app/comprobantes/actions";

export interface ProductoComprobanteOption {
  id: number;
  sku: string;
  codigoBarras: string | null;
  nombre: string;
  marca: string | null;
  imagenUrl: string | null;
  precioUnitario: number;
  stockActual: number;
  unidadAbreviatura: string;
  unidadPermiteDecimales: boolean;
}

interface CartLine {
  producto: ProductoComprobanteOption;
  cantidad: string;
}

export function NuevoComprobanteClient({
  productos,
}: {
  productos: ProductoComprobanteOption[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [clienteNombre, setClienteNombre] = useState("");
  const [clienteDocumento, setClienteDocumento] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return productos.slice(0, 8);
    return productos
      .filter((p) => {
        const hay = [p.sku, p.nombre, p.marca ?? "", p.codigoBarras ?? ""]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 10);
  }, [productos, query]);

  const addProduct = (prod: ProductoComprobanteOption) => {
    setError(null);
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.producto.id === prod.id);
      if (idx >= 0) {
        const next = [...prev];
        const currentQty = Number(next[idx].cantidad) || 0;
        const incremented = Math.min(prod.stockActual, currentQty + 1);
        next[idx] = { ...next[idx], cantidad: String(incremented) };
        return next;
      }
      const initialQty = prod.stockActual >= 1 ? "1" : String(prod.stockActual);
      return [...prev, { producto: prod, cantidad: initialQty }];
    });
  };

  const updateLineQty = (productoId: number, value: string) => {
    setLines((prev) =>
      prev.map((l) =>
        l.producto.id === productoId ? { ...l, cantidad: value } : l
      )
    );
  };

  const removeLine = (productoId: number) => {
    setLines((prev) => prev.filter((l) => l.producto.id !== productoId));
  };

  const total = useMemo(() => {
    return lines.reduce((acc, line) => {
      const qty = Number(line.cantidad);
      if (!Number.isFinite(qty) || qty <= 0) return acc;
      return round2(acc + round2(qty * line.producto.precioUnitario));
    }, 0);
  }, [lines]);

  const handleEmitir = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (lines.length === 0) {
      setError("Agrega al menos un producto al comprobante.");
      return;
    }

    const items = lines.map((l) => ({
      productoId: l.producto.id,
      cantidad: Number(l.cantidad),
    }));

    startTransition(async () => {
      const res = await emitirComprobante({
        clienteNombre,
        clienteDocumento,
        observaciones,
        items,
      });

      if (!res.ok || !res.data) {
        setError(res.ok ? "Error inesperado al emitir." : res.error);
        return;
      }

      router.push(`/comprobantes/${res.data.id}`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <Link
          href="/comprobantes"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a comprobantes
        </Link>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Nuevo Comprobante / Nota de Venta
        </h1>
        <p className="text-sm text-slate-500">
          Al emitir el comprobante se descontará automáticamente el stock y se
          generará el documento imprimible.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleEmitir}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Izquierda (65%): Buscador + Tabla de ítems */}
        <div className="space-y-4 lg:col-span-8">
          <section className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar producto activo por nombre, SKU, marca o código de barras..."
                className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            {searchResults.length === 0 ? (
              <p className="py-3 text-center text-xs text-slate-500">
                No se encontraron productos activos con stock disponible.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 rounded-md border border-slate-200 max-h-56 overflow-y-auto">
                {searchResults.map((p) => {
                  const sinStock = p.stockActual <= 0;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProductThumbnail
                          src={p.imagenUrl}
                          alt={p.nombre}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">
                            {p.nombre}
                          </p>
                          <p className="font-mono text-xs text-slate-500">
                            {p.sku} · {formatMoney(p.precioUnitario)} · Stock:{" "}
                            {formatQuantity(
                              p.stockActual,
                              p.unidadPermiteDecimales
                            )}{" "}
                            {p.unidadAbreviatura}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={sinStock}
                        onClick={() => addProduct(p)}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-orange-500 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {sinStock ? "Agotado" : "Agregar"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Detalle del comprobante ({lines.length}{" "}
                {lines.length === 1 ? "ítem" : "ítems"})
              </h2>
            </div>

            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Producto</th>
                  <th className="px-4 py-2.5 w-32">Cantidad</th>
                  <th className="px-4 py-2.5 text-right">P. Unit.</th>
                  <th className="px-4 py-2.5 text-right">Subtotal</th>
                  <th className="px-3 py-2.5 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lines.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center text-sm text-slate-500"
                    >
                      Usa el buscador superior para agregar productos al
                      comprobante.
                    </td>
                  </tr>
                ) : (
                  lines.map((line) => {
                    const qty = Number(line.cantidad);
                    const sub =
                      Number.isFinite(qty) && qty > 0
                        ? round2(qty * line.producto.precioUnitario)
                        : 0;
                    const superaStock =
                      Number.isFinite(qty) && qty > line.producto.stockActual;

                    return (
                      <tr key={line.producto.id}>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <ProductThumbnail
                              src={line.producto.imagenUrl}
                              alt={line.producto.nombre}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900">
                                {line.producto.nombre}
                              </p>
                              <p className="font-mono text-xs text-slate-500">
                                {line.producto.sku} · Disp:{" "}
                                {formatQuantity(
                                  line.producto.stockActual,
                                  line.producto.unidadPermiteDecimales
                                )}{" "}
                                {line.producto.unidadAbreviatura}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              required
                              min={
                                line.producto.unidadPermiteDecimales
                                  ? "0.001"
                                  : "1"
                              }
                              max={line.producto.stockActual}
                              step={
                                line.producto.unidadPermiteDecimales
                                  ? "0.001"
                                  : "1"
                              }
                              value={line.cantidad}
                              onChange={(e) =>
                                updateLineQty(line.producto.id, e.target.value)
                              }
                              className={
                                superaStock
                                  ? "h-8 w-20 rounded border border-red-400 bg-red-50 px-2 font-mono text-sm tabular-nums text-red-700"
                                  : "h-8 w-20 rounded border border-slate-300 bg-white px-2 font-mono text-sm tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
                              }
                            />
                            <span className="font-mono text-xs text-slate-500">
                              {line.producto.unidadAbreviatura}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                          {formatMoney(line.producto.precioUnitario)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono tabular-nums font-medium text-slate-900">
                          {formatMoney(sub)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => removeLine(line.producto.id)}
                            aria-label="Quitar producto"
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>
        </div>

        {/* Derecha (35%): Resumen fijo */}
        <div className="lg:col-span-4">
          <section className="sticky top-6 rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Datos del comprobante
            </h2>

            <div className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="comp-cliente"
                  className="block text-xs font-medium text-slate-700"
                >
                  Cliente (opcional)
                </label>
                <input
                  id="comp-cliente"
                  type="text"
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                  placeholder="Público general"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="comp-doc"
                  className="block text-xs font-medium text-slate-700"
                >
                  CI / NIT / Teléfono (opcional)
                </label>
                <input
                  id="comp-doc"
                  type="text"
                  value={clienteDocumento}
                  onChange={(e) => setClienteDocumento(e.target.value)}
                  placeholder="Referencia del cliente"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="comp-obs"
                  className="block text-xs font-medium text-slate-700"
                >
                  Observaciones (opcional)
                </label>
                <textarea
                  id="comp-obs"
                  rows={2}
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Nota impresa al pie del comprobante"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Total a emitir
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                  {formatMoney(total)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Comprobante interno / nota de venta (sin validez fiscal).
              </p>
            </div>

            <button
              type="submit"
              disabled={isPending || lines.length === 0}
              className="h-10 w-full rounded-md bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
            >
              {isPending ? "Emitiendo..." : "Emitir comprobante"}
            </button>
          </section>
        </div>
      </form>
    </div>
  );
}
