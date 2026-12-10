"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Power, X } from "lucide-react";
import {
  createUsuario,
  updateUsuario,
  toggleUsuarioActivo,
} from "@/app/usuarios/actions";
import type { UserRole } from "@/lib/auth";

export interface UsuarioRow {
  id: number;
  nombre: string;
  email: string;
  rol: UserRole;
  activo: boolean;
}

const ROL_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador",
  ALMACENERO: "Almacenero",
  CONSULTA: "Solo consulta",
};

export function UsuariosClient({
  usuarios,
  currentUserId,
}: {
  usuarios: UsuarioRow[];
  currentUserId: number;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UsuarioRow | null>(null);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState<UserRole>("ALMACENERO");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  const openCreate = () => {
    setEditing(null);
    setNombre("");
    setEmail("");
    setPassword("");
    setRol("ALMACENERO");
    setError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (u: UsuarioRow) => {
    setEditing(u);
    setNombre(u.nombre);
    setEmail(u.email);
    setPassword("");
    setRol(u.rol);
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
        ? await updateUsuario(editing.id, { nombre, rol, password })
        : await createUsuario({ nombre, email, password, rol });

      if (!res.ok) {
        setError(res.error);
        setFieldErrors(res.fieldErrors ?? {});
        return;
      }
      setModalOpen(false);
    });
  };

  const handleToggle = (u: UsuarioRow) => {
    const accion = u.activo ? "desactivar" : "reactivar";
    if (!window.confirm(`¿Deseas ${accion} a ${u.nombre}?`)) return;
    startTransition(async () => {
      const res = await toggleUsuarioActivo(u.id, !u.activo);
      if (!res.ok) alert(res.error);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Usuarios y Roles
          </h1>
          <p className="text-sm text-slate-500">
            Control de acceso al sistema ({usuarios.length} cuentas)
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orange-600 px-3.5 text-sm font-medium text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Nuevo usuario
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Correo</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usuarios.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5 font-medium text-slate-900">
                  {u.nombre}
                  {u.id === currentUserId && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      (tú)
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                  {u.email}
                </td>
                <td className="px-4 py-2.5 text-xs font-medium text-slate-700">
                  {ROL_LABELS[u.rol]}
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className={
                      u.activo
                        ? "rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                        : "rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                    }
                  >
                    {u.activo ? "Activo" : "Inactivo"}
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
                    {u.id !== currentUserId && (
                      <button
                        type="button"
                        onClick={() => handleToggle(u)}
                        disabled={isPending}
                        className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <Power className="h-3.5 w-3.5" />
                        {u.activo ? "Desactivar" : "Reactivar"}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold text-slate-900">
                {editing ? "Editar usuario" : "Nuevo usuario"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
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
                <label className="block text-xs font-medium text-slate-700">
                  Nombre completo <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                {fieldErrors.nombre && (
                  <p className="text-xs text-red-600">{fieldErrors.nombre}</p>
                )}
              </div>

              {!editing && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Correo electrónico <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-red-600">{fieldErrors.email}</p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Rol <span className="text-red-600">*</span>
                </label>
                <select
                  value={rol}
                  onChange={(e) => setRol(e.target.value as UserRole)}
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                >
                  <option value="ADMIN">Administrador (acceso total)</option>
                  <option value="ALMACENERO">
                    Almacenero (catálogo, stock y comprobantes)
                  </option>
                  <option value="CONSULTA">Solo consulta (lectura)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  {editing
                    ? "Nueva contraseña (dejar vacío para mantener)"
                    : "Contraseña"}{" "}
                  {!editing && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="password"
                  required={!editing}
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                {fieldErrors.password && (
                  <p className="text-xs text-red-600">{fieldErrors.password}</p>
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
                      : "Crear usuario"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
