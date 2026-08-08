import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal do Expositor — Feiras SaaS",
  description: "Dashboard, leads e CRM do expositor.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="flex min-h-screen">
          <nav className="flex w-56 flex-col gap-1 border-r border-slate-200 bg-white p-4">
            <div className="mb-4 px-2 text-lg font-bold text-brand">Feiras SaaS · Expositor</div>
            <Link href="/" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Dashboard
            </Link>
            <Link href="/leads" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Leads
            </Link>
            <Link href="/crm" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              CRM
            </Link>
          </nav>
          <main className="flex-1 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
