export default function ComprobantesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Comprobantes / Notas de Venta
        </h1>
        <p className="text-sm text-slate-500">
          Emisión de comprobantes internos en PDF con descuento automático de stock
        </p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-900">
          Módulo planificado para Fase 2
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Aquí podrás emitir notas de venta, imprimir PDF y anular comprobantes con reintegro automático al inventario.
        </p>
      </div>
    </div>
  );
}
