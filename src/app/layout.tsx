import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { STORE_NAME } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: `${STORE_NAME} — Inventario`,
  description: "Sistema de control de inventario para ferretería",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="es">
      <body className="font-sans">
        <AppShell user={user}>{children}</AppShell>
      </body>
    </html>
  );
}
