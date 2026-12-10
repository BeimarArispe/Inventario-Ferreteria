import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { productos: true } } },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Categorías
        </h1>
        <p className="text-sm text-slate-500">
          Clasificación del catálogo de ferretería ({categorias.length} registradas)
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Descripción</th>
              <th className="px-4 py-3 text-right">Productos</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categorias.map((cat) => (
              <tr key={cat.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5 font-medium text-slate-900">
                  {cat.nombre}
                </td>
                <td className="px-4 py-2.5 text-slate-500">
                  {cat.descripcion || "—"}
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {cat._count.productos}
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className={
                      cat.activo
                        ? "rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                        : "rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                    }
                  >
                    {cat.activo ? "Activa" : "Inactiva"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
