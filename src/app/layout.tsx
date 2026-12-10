import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { STORE_NAME } from "@/lib/utils";

export const metadata: Metadata = {
  title: `${STORE_NAME} — Inventario`,
  description: "Sistema de control de inventario para ferretería",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
