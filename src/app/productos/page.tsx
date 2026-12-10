import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const count = await prisma.producto.count();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Productos
          </h1>
          <p className="text-sm text-slate-500">
            Catálogo de artículos, precios unitarios y existencias
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-900">
          Módulo de Productos preparado ({count} registros)
        </p>
        <p className="mt-1 text-sm text-slate-500">
          El listado completo, buscador, filtros y formulario de alta/edición se
          implementarán en el siguiente paso (Fase 1).
        </p>
      </div>
    </div>
  );
}
