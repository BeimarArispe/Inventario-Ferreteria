import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function UnidadesPage() {
  const unidades = await prisma.unidadMedida.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { productos: true } } },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Unidades de Medida
        </h1>
        <p className="text-sm text-slate-500">
          Unidades enteras y fraccionables para control de existencias ({unidades.length} registradas)
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Abreviatura</th>
              <th className="px-4 py-3">Tipo de cantidad</th>
              <th className="px-4 py-3 text-right">Productos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {unidades.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5 font-medium text-slate-900">
                  {u.nombre}
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-700">
                  {u.abreviatura}
                </td>
                <td className="px-4 py-2.5 text-slate-600">
                  {u.permiteDecimales ? "Permite decimales" : "Solo enteros"}
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {u._count.productos}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
