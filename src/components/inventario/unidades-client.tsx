"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Power, X } from "lucide-react";
import {
  createUnidad,
  updateUnidad,
  toggleUnidadActivo,
} from "@/app/unidades/actions";

export interface UnidadRow {
  id: number;
  nombre: string;
  abreviatura: string;
  permiteDecimales: boolean;
  activo: boolean;
  productosCount: number;
}

export function UnidadesClient({ unidades }: { unidades: UnidadRow[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UnidadRow | null>(null);
  const [nombre, setNombre] = useState("");
  const [abreviatura, setAbreviatura] = useState("");
  const [permiteDecimales, setPermiteDecimales] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showInactivas, setShowInactivas] = useState(false);
  const [isPending, startTransition] = useTransition();

  const visible = showInactivas ? unidades : unidades.filter((u) => u.activo);

  const openCreate = () => {
    setEditing(null);
    setNombre("");
    setAbreviatura("");
    setPermiteDecimales(false);
    setError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (u: UnidadRow) => {
    setEditing(u);
    setNombre(u.nombre);
    setAbreviatura(u.abreviatura);
    setPermiteDecimales(u.permiteDecimales);
    setError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const payload = { nombre, abreviatura, permiteDecimales };
      const res = editing
        ? await updateUnidad(editing.id, payload)
        : await createUnidad(payload);

      if (!res.ok) {
        setError(res.error);
        setFieldErrors(res.fieldErrors ?? {});
        return;
      }
      setModalOpen(false);
    });
  };

  const handleToggle = (u: UnidadRow) => {
    const accion = u.activo ? "desactivar" : "reactivar";
    if (!window.confirm(`¿Deseas ${accion} la unidad "${u.nombre}"?`)) {
      return;
    }
    startTransition(async () => {
      await toggleUnidadActivo(u.id, !u.activo);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Unidades de Medida
          </h1>
          <p className="text-sm text-slate-500">
            Control de unidades enteras y fraccionables ({visible.length}{" "}
            visibles de {unidades.length})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={showInactivas}
              onChange={(e) => setShowInactivas(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-orange-600"
            />
            Mostrar inactivas
          </label>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orange-600 px-3.5 text-sm font-medium text-white hover:bg-orange-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nueva unidad
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Abreviatura</th>
              <th className="px-4 py-3">Tipo de cantidad</th>
              <th className="px-4 py-3 text-right">Productos</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  No hay unidades para mostrar.
                </td>
              </tr>
            ) : (
              visible.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-medium text-slate-900">
                    {u.nombre}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-700">
                    {u.abreviatura}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={
                        u.permiteDecimales
                          ? "rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800"
                          : "rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700"
                      }
                    >
                      {u.permiteDecimales
                        ? "Permite decimales"
                        : "Solo enteros"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                    {u.productosCount}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={
                        u.activo
                          ? "rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                          : "rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                      }
                    >
                      {u.activo ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        disabled={isPending}
                        className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(u)}
                        disabled={isPending}
                        className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Power className="h-3.5 w-3.5" />
                        {u.activo ? "Desactivar" : "Reactivar"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold text-slate-900">
                {editing ? "Editar unidad de medida" : "Nueva unidad de medida"}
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="uni-nombre"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Nombre <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="uni-nombre"
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Metro"
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  {fieldErrors.nombre && (
                    <p className="text-xs text-red-600">{fieldErrors.nombre}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="uni-abr"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Abreviatura <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="uni-abr"
                    type="text"
                    required
                    value={abreviatura}
                    onChange={(e) => setAbreviatura(e.target.value)}
                    placeholder="Ej. m"
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  {fieldErrors.abreviatura && (
                    <p className="text-xs text-red-600">
                      {fieldErrors.abreviatura}
                    </p>
                  )}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={permiteDecimales}
                  onChange={(e) => setPermiteDecimales(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-orange-600"
                />
                <span className="text-xs text-slate-700">
                  <strong className="block font-medium text-slate-900">
                    Permite cantidades decimales
                  </strong>
                  Activar para productos fraccionables como metros, kilogramos o
                  litros (ej. 2.5 m). Desactivar para piezas o cajas.
                </span>
              </label>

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
                  {isPending
                    ? "Guardando..."
                    : editing
                      ? "Guardar cambios"
                      : "Crear unidad"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
