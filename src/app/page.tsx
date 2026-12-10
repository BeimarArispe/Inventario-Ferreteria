import Link from "next/link";
import {
  Package,
  AlertTriangle,
  PackageX,
  Tags,
  Ruler,
  Plus,
  FileText,
  ArrowLeftRight,
  Download,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatQuantity } from "@/lib/utils";
import { ProductThumbnail } from "@/components/inventario/product-thumbnail";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [totalProductos, totalCategorias, totalUnidades, productosActivos] =
    await Promise.all([
      prisma.producto.count({ where: { activo: true } }),
      prisma.categoria.count({ where: { activo: true } }),
      prisma.unidadMedida.count({ where: { activo: true } }),
      prisma.producto.findMany({
        where: { activo: true },
        select: {
          id: true,
          sku: true,
          nombre: true,
          imagenUrl: true,
          stockActual: true,
          stockMinimo: true,
          unidadMedida: { select: { abreviatura: true, permiteDecimales: true } },
        },
        orderBy: { stockActual: "asc" },
      }),
    ]);

  let agotados = 0;
  let stockBajo = 0;
  const alertas: typeof productosActivos = [];

  for (const p of productosActivos) {
    const actual = Number(p.stockActual);
    const minimo = Number(p.stockMinimo);
    if (actual <= 0) {
      agotados++;
      alertas.push(p);
    } else if (actual <= minimo) {
      stockBajo++;
      alertas.push(p);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Resumen de Inventario
          </h1>
          <p className="text-sm text-slate-500">
            Estado actual del almacén principal
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/comprobantes/nuevo"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <FileText className="h-4 w-4 text-slate-500" />
            Nuevo comprobante
          </Link>
          <Link
            href="/productos/nuevo"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orange-600 px-3.5 text-sm font-medium text-white hover:bg-orange-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nuevo producto
          </Link>
        </div>
      </div>

      {/* Indicadores principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Productos activos
            </span>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {totalProductos}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Stock bajo
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-amber-700">
            {stockBajo}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Agotados
            </span>
            <PackageX className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-red-700">
            {agotados}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Categorías / Unidades
            </span>
            <Tags className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {totalCategorias}{" "}
            <span className="text-base font-normal text-slate-400">/ {totalUnidades}</span>
          </p>
        </div>
      </div>

      {/* Sección inferior */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Alertas de reposición
            </h2>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-500">
                {alertas.length} artículos
              </span>
              {alertas.length > 0 && (
                <a
                  href="/api/export/stock-bajo"
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5 text-slate-500" />
                  CSV
                </a>
              )}
            </div>
          </div>
          {alertas.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              {totalProductos === 0
                ? "Aún no hay productos registrados. Carga tu catálogo desde el módulo de Productos."
                : "Todos los productos activos tienen stock por encima del mínimo."}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {alertas.slice(0, 8).map((item) => {
                const actual = Number(item.stockActual);
                const isAgotado = actual <= 0;
                return (
                  <Link
                    key={item.id}
                    href={`/productos/${item.id}/editar`}
                    className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ProductThumbnail
                        src={item.imagenUrl}
                        alt={item.nombre}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">
                          {item.nombre}
                        </p>
                        <p className="font-mono text-xs text-slate-500">{item.sku}</p>
                      </div>
                    </div>
                    <span
                      className={
                        isAgotado
                          ? "rounded border border-red-200 bg-red-50 px-2 py-0.5 font-mono text-xs font-medium text-red-700"
                          : "rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-xs font-medium text-amber-800"
                      }
                    >
                      {formatQuantity(actual, item.unidadMedida.permiteDecimales)}{" "}
                      {item.unidadMedida.abreviatura}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Accesos de catálogo
            </h2>
          </div>
          <div className="divide-y divide-slate-100 text-sm">
            <Link
              href="/categorias"
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5 text-slate-700">
                <Tags className="h-4 w-4 text-slate-400" />
                Categorías
              </span>
              <span className="font-mono text-xs text-slate-500">
                {totalCategorias}
              </span>
            </Link>
            <Link
              href="/unidades"
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5 text-slate-700">
                <Ruler className="h-4 w-4 text-slate-400" />
                Unidades de medida
              </span>
              <span className="font-mono text-xs text-slate-500">
                {totalUnidades}
              </span>
            </Link>
            <Link
              href="/comprobantes"
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5 text-slate-700">
                <FileText className="h-4 w-4 text-slate-400" />
                Comprobantes
              </span>
              <span className="text-xs text-slate-400">Ver →</span>
            </Link>
            <Link
              href="/movimientos"
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5 text-slate-700">
                <ArrowLeftRight className="h-4 w-4 text-slate-400" />
                Movimientos (Kardex)
              </span>
              <span className="text-xs text-slate-400">Ver →</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
