"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Plus, Search, Pencil, Power, X, Package, Download } from "lucide-react";
import {
  formatMoney,
  formatQuantity,
  getStockStatus,
  type StockStatus,
} from "@/lib/utils";
import { toggleProductoActivo } from "@/app/productos/actions";

export interface ProductoListRow {
  id: number;
  sku: string;
  codigoBarras: string | null;
  nombre: string;
  marca: string | null;
  ubicacion: string | null;
  imagenUrl: string | null;
  precioUnitario: number;
  stockActual: number;
  stockMinimo: number;
  activo: boolean;
  categoriaId: number;
  categoriaNombre: string;
  unidadAbreviatura: string;
  unidadPermiteDecimales: boolean;
}

interface CategoriaOption {
  id: number;
  nombre: string;
}

const PAGE_SIZE = 20;

export function ProductosClient({
  productos,
  categorias,
}: {
  productos: ProductoListRow[];
  categorias: CategoriaOption[];
}) {
  const [query, setQuery] = useState("");
  const [categoriaId, setCategoriaId] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<"all" | StockStatus>("all");
  const [showInactivos, setShowInactivos] = useState(false);
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return productos.filter((p) => {
      if (!showInactivos && !p.activo) return false;
      if (categoriaId !== "all" && String(p.categoriaId) !== categoriaId) {
        return false;
      }
      if (stockFilter !== "all") {
        const status = getStockStatus(p.stockActual, p.stockMinimo);
        if (status !== stockFilter) return false;
      }
      if (q) {
        const haystack = [p.sku, p.nombre, p.marca ?? "", p.codigoBarras ?? ""]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [productos, query, categoriaId, stockFilter, showInactivos]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasFilters =
    query.trim() !== "" ||
    categoriaId !== "all" ||
    stockFilter !== "all" ||
    showInactivos;

  const clearFilters = () => {
    setQuery("");
    setCategoriaId("all");
    setStockFilter("all");
    setShowInactivos(false);
    setPage(1);
  };

  const handleToggle = (p: ProductoListRow) => {
    const accion = p.activo ? "desactivar" : "reactivar";
    if (!window.confirm(`¿Deseas ${accion} el producto "${p.nombre}"?`)) {
      return;
    }
    startTransition(async () => {
      await toggleProductoActivo(p.id, !p.activo);
    });
  };

  const renderStockBadge = (p: ProductoListRow) => {
    if (!p.activo) {
      return (
        <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          Inactivo
        </span>
      );
    }
    const status = getStockStatus(p.stockActual, p.stockMinimo);
    if (status === "agotado") {
      return (
        <span className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
          Agotado
        </span>
      );
    }
    if (status === "bajo") {
      return (
        <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
          Stock bajo
        </span>
      );
    }
    return (
      <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
        Disponible
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Productos
          </h1>
          <p className="text-sm text-slate-500">
            {filtered.length} artículo{filtered.length === 1 ? "" : "s"}{" "}
            {hasFilters ? "coinciden con los filtros" : "en catálogo"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/export/inventario"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Exportar CSV
          </a>
          <Link
            href="/productos/nuevo"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-orange-600 px-3.5 text-sm font-medium text-white hover:bg-orange-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nuevo producto
          </Link>
        </div>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por nombre, SKU, marca o código... (pulsa /)"
              className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoriaId}
              onChange={(e) => {
                setCategoriaId(e.target.value);
                setPage(1);
              }}
              aria-label="Filtrar por categoría"
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="all">Todas las categorías</option>
              {categorias.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value as "all" | StockStatus);
                setPage(1);
              }}
              aria-label="Filtrar por estado de stock"
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-800 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="all">Todo el stock</option>
              <option value="normal">Disponible</option>
              <option value="bajo">Stock bajo</option>
              <option value="agotado">Agotado</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 md:col-span-2 md:justify-end">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={showInactivos}
                onChange={(e) => {
                  setShowInactivos(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded border-slate-300 accent-orange-600"
              />
              Inactivos
            </label>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Limpiar filtros"
                className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 px-2 text-xs text-slate-600 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabla en escritorio */}
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Ubicación</th>
              <th className="px-4 py-3 text-right">Precio Unit.</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageItems.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center text-sm text-slate-500"
                >
                  {productos.length === 0
                    ? "No hay productos registrados todavía. Crea el primero con el botón 'Nuevo producto'."
                    : "No se encontraron productos con los filtros actuales."}
                </td>
              </tr>
            ) : (
              pageItems.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-mono text-xs font-medium text-slate-700">
                    {p.sku}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50">
                        {p.imagenUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.imagenUrl}
                            alt={p.nombre}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">{p.nombre}</p>
                        {p.marca && (
                          <p className="text-xs text-slate-500">{p.marca}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {p.categoriaNombre}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">
                    {p.ubicacion || "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {formatMoney(p.precioUnitario)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums font-medium text-slate-900">
                    {formatQuantity(p.stockActual, p.unidadPermiteDecimales)}{" "}
                    <span className="font-normal text-slate-500">
                      {p.unidadAbreviatura}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">{renderStockBadge(p)}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        href={`/productos/${p.id}/editar`}
                        className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleToggle(p)}
                        disabled={isPending}
                        className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        title={p.activo ? "Desactivar" : "Reactivar"}
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Tarjetas en móvil */}
      <div className="space-y-2.5 md:hidden">
        {pageItems.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
            {productos.length === 0
              ? "No hay productos registrados todavía."
              : "No hay coincidencias con los filtros actuales."}
          </div>
        ) : (
          pageItems.map((p) => (
            <div
              key={p.id}
              className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50">
                    {p.imagenUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imagenUrl}
                        alt={p.nombre}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-slate-500">{p.sku}</p>
                    <p className="font-medium text-slate-900">{p.nombre}</p>
                    <p className="text-xs text-slate-500">
                      {p.categoriaNombre}
                      {p.marca ? ` · ${p.marca}` : ""}
                      {p.ubicacion ? ` · ${p.ubicacion}` : ""}
                    </p>
                  </div>
                </div>
                {renderStockBadge(p)}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                    {formatQuantity(p.stockActual, p.unidadPermiteDecimales)}{" "}
                    <span className="font-normal text-slate-500">
                      {p.unidadAbreviatura}
                    </span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-600">
                    {formatMoney(p.precioUnitario)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/productos/${p.id}/editar`}
                    className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 px-2.5 text-xs font-medium text-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggle(p)}
                    disabled={isPending}
                    className="inline-flex h-8 items-center rounded border border-slate-200 px-2 text-slate-600"
                  >
                    <Power className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Página {safePage} de {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 rounded border border-slate-300 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 rounded border border-slate-300 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
