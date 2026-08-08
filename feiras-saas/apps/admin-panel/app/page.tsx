import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Visão geral</h1>
      <p className="max-w-2xl text-sm text-slate-500">
        Este painel administra as entidades do Módulo Feira (pavilhões, estandes, expositores,
        programação, patrocinadores, serviços). Evento, ingressos e checkout são administrados
        pelo Hi.Events — ver <code>docs/01-arquitetura.md</code>.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Pavilhões e estandes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-500">
            Cadastre a estrutura física da feira e posicione os estandes no mapa.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Expositores e produtos</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-500">
            Empresas expositoras, catálogo de produtos e categorias.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Roadmap</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-500">
            Programação, patrocinadores, notificações e auditoria seguem o backlog em
            <code> docs/08-backlog.md</code>.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
