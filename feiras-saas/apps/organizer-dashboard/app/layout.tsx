import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dashboard do Organizador — Feiras SaaS",
  description: "Indicadores da feira: estrutura, expositores e leads gerados.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="border-b border-slate-200 bg-white px-8 py-4">
          <span className="text-lg font-bold text-brand">Feiras SaaS · Organizador</span>
        </header>
        <main className="p-8">{children}</main>
      </body>
    </html>
  );
}
