import type { Metadata } from "next";
import { SidebarNav } from "@/components/sidebar-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Painel Administrativo — Feiras SaaS",
  description: "Cadastro de pavilhões, estandes, expositores, programação e demais entidades do Módulo Feira.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="flex min-h-screen">
          <SidebarNav />
          <main className="flex-1 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
