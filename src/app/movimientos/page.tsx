export default function MovimientosPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Movimientos (Kardex)
        </h1>
        <p className="text-sm text-slate-500">
          Historial de entradas, salidas y ajustes de inventario
        </p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-900">
          Módulo planificado para Fase 2
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Aquí se registrarán todas las entradas por reposición, salidas manuales, ajustes físicos y salidas por comprobantes.
        </p>
      </div>
    </div>
  );
}
