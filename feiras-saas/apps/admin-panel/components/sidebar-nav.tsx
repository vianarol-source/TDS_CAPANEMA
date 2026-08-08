import Link from "next/link";

const sections: Array<{ label: string; href: string; ready: boolean }> = [
  { label: "Visão geral", href: "/", ready: true },
  { label: "Pavilhões e estandes", href: "/pavilions", ready: true },
  { label: "Expositores e produtos", href: "/exhibitors", ready: true },
  { label: "Programação", href: "/sessions", ready: false },
  { label: "Patrocinadores e parceiros", href: "/sponsors", ready: false },
  { label: "Serviços (mapa)", href: "/service-points", ready: false },
  { label: "Notificações e banners", href: "/notifications", ready: false },
  { label: "Equipe e permissões", href: "/team", ready: false },
  { label: "Auditoria", href: "/audit", ready: false },
];

export function SidebarNav() {
  return (
    <nav className="flex w-64 flex-col gap-1 border-r border-slate-200 bg-white p-4">
      <div className="mb-4 px-2 text-lg font-bold text-brand">Feiras SaaS · Admin</div>
      {sections.map((item) =>
        item.ready ? (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            {item.label}
          </Link>
        ) : (
          <span
            key={item.href}
            className="cursor-not-allowed rounded-lg px-3 py-2 text-sm text-slate-400"
            title="Módulo no roadmap — ver docs/09-roadmap.md"
          >
            {item.label} <span className="text-xs">(em breve)</span>
          </span>
        ),
      )}
    </nav>
  );
}
