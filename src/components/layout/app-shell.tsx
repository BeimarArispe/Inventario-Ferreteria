"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import {
  LayoutGrid,
  Package,
  Tags,
  Ruler,
  FileText,
  ArrowLeftRight,
  Truck,
  Users,
  LogOut,
  Menu,
  X,
  Wrench,
} from "lucide-react";
import { cn, STORE_NAME } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";
import { logoutAction } from "@/app/login/actions";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const primaryNav: NavItem[] = [
  { label: "Inicio", href: "/", icon: LayoutGrid },
  { label: "Productos", href: "/productos", icon: Package },
  { label: "Categorías", href: "/categorias", icon: Tags },
  { label: "Unidades", href: "/unidades", icon: Ruler },
];

const operationNav: NavItem[] = [
  { label: "Comprobantes", href: "/comprobantes", icon: FileText },
  { label: "Movimientos", href: "/movimientos", icon: ArrowLeftRight },
  { label: "Proveedores", href: "/proveedores", icon: Truck },
];

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: SessionUser | null;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (pathname === "/login") {
    return <>{children}</>;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  const renderNavSection = (title: string, items: NavItem[]) => (
    <div className="space-y-1">
      <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </p>
      <nav className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-slate-800 text-white border-l-2 border-orange-500 rounded-l-none pl-[10px]"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-orange-400" : "text-slate-400"
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex h-14 items-center gap-2.5 border-b border-slate-800 px-4">
        <div className="flex h-7 w-7 items-center justify-center rounded bg-orange-600 text-white">
          <Wrench className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight text-white">
            {STORE_NAME}
          </p>
          <p className="text-[11px] text-slate-400">Control de Inventario</p>
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {renderNavSection("Catálogo", primaryNav)}
        {renderNavSection("Operación", operationNav)}
        {user?.rol === "ADMIN" &&
          renderNavSection("Administración", [
            { label: "Usuarios", href: "/usuarios", icon: Users },
          ])}
      </div>

      <div className="border-t border-slate-800 px-3 py-3 text-xs text-slate-400">
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-200">
                {user.nombre}
              </p>
              <p className="truncate text-[11px] text-slate-400">{user.rol}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              title="Cerrar sesión"
              className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between px-1">
            <span>Almacén Principal</span>
            <span className="font-mono text-[11px] text-slate-500">v1.0</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 print:bg-white">
      {/* Sidebar escritorio */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-800 lg:block print:hidden">
        {sidebarContent}
      </aside>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-64 shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-3.5 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Contenido principal */}
      <div className="lg:pl-60 print:pl-0">
        {/* Barra superior móvil */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden print:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menú"
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-slate-900">
            {STORE_NAME}
          </span>
          <div className="w-8" />
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
