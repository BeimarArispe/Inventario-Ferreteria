"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Power, X } from "lucide-react";
import {
  createCategoria,
  updateCategoria,
  toggleCategoriaActivo,
} from "@/app/categorias/actions";

export interface CategoriaRow {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  productosCount: number;
}

export function CategoriasClient({
  categorias,
}: {
  categorias: CategoriaRow[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoriaRow | null>(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showInactivas, setShowInactivas] = useState(false);
  const [isPending, startTransition] = useTransition();

  const visible = showInactivas
    ? categorias
    : categorias.filter((c) => c.activo);

  const openCreate = () => {
    setEditing(null);
    setNombre("");
    setDescripcion("");
    setError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat: CategoriaRow) => {
    setEditing(cat);
    setNombre(cat.nombre);
    setDescripcion(cat.descripcion ?? "");
    setError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const res = editing
        ? await updateCategoria(editing.id, { nombre, descripcion })
        : await createCategoria({ nombre, descripcion });

      if (!res.ok) {
        setError(res.error);
        setFieldErrors(res.fieldErrors ?? {});
        return;
      }
      setModalOpen(false);
    });
  };

  const handleToggle = (cat: CategoriaRow) => {
    const accion = cat.activo ? "desactivar" : "reactivar";
    if (!window.confirm(`¿Deseas ${accion} la categoría "${cat.nombre}"?`)) {
      return;
    }
    startTransition(async () => {
      await toggleCategoriaActivo(cat.id, !cat.activo);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Categorías
          </h1>
          <p className="text-sm text-slate-500">
            Clasificación del catálogo ({visible.length} visibles de{" "}
            {categorias.length})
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
            Nueva categoría
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="hidden px-4 py-3 sm:table-cell">Descripción</th>
              <th className="px-4 py-3 text-right">Productos</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  No hay categorías para mostrar.
                </td>
              </tr>
            ) : (
              visible.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-medium text-slate-900">
                    {cat.nombre}
                  </td>
                  <td className="hidden px-4 py-2.5 text-slate-500 sm:table-cell">
                    {cat.descripcion || "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                    {cat.productosCount}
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
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        disabled={isPending}
                        className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(cat)}
                        disabled={isPending}
                        title={cat.activo ? "Desactivar" : "Reactivar"}
                        className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Power className="h-3.5 w-3.5" />
                        {cat.activo ? "Desactivar" : "Reactivar"}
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
                {editing ? "Editar categoría" : "Nueva categoría"}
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
                <label
                  htmlFor="cat-nombre"
                  className="block text-xs font-medium text-slate-700"
                >
                  Nombre <span className="text-red-600">*</span>
                </label>
                <input
                  id="cat-nombre"
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Herramientas Manuales"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                {fieldErrors.nombre && (
                  <p className="text-xs text-red-600">{fieldErrors.nombre}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cat-desc"
                  className="block text-xs font-medium text-slate-700"
                >
                  Descripción (opcional)
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Detalle breve del tipo de productos en esta categoría"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                {fieldErrors.descripcion && (
                  <p className="text-xs text-red-600">
                    {fieldErrors.descripcion}
                  </p>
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
                  {isPending
                    ? "Guardando..."
                    : editing
                      ? "Guardar cambios"
                      : "Crear categoría"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
