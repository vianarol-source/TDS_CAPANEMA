"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { KpiCard } from "@/components/kpi-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Stand {
  id: string;
  exhibitorId: string | null;
}

interface Pavilion {
  id: string;
  name: string;
  stands: Stand[];
}

interface Exhibitor {
  id: string;
  tradeName: string;
}

const DEMO_EVENT_ID = process.env.NEXT_PUBLIC_DEMO_EVENT_ID ?? "";

export default function DashboardPage() {
  const [pavilions, setPavilions] = useState<Pavilion[] | null>(null);
  const [exhibitors, setExhibitors] = useState<Exhibitor[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!DEMO_EVENT_ID) {
      setError("Defina NEXT_PUBLIC_DEMO_EVENT_ID em .env.local (id da feira retornado pelo seed).");
      return;
    }
    Promise.all([
      apiFetch<Pavilion[]>(`/pavilions?eventId=${DEMO_EVENT_ID}`),
      apiFetch<Exhibitor[]>(`/events/${DEMO_EVENT_ID}/exhibitors`),
    ])
      .then(([p, e]) => {
        setPavilions(p);
        setExhibitors(e);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const totalStands = pavilions?.reduce((sum, p) => sum + p.stands.length, 0) ?? 0;
  const occupiedStands = pavilions?.reduce((sum, p) => sum + p.stands.filter((s) => s.exhibitorId).length, 0) ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Visão geral da feira</h1>

      {error && <Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</Card>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <KpiCard label="Pavilhões" value={String(pavilions?.length ?? "—")} />
        <KpiCard label="Estandes" value={String(totalStands || "—")} hint={`${occupiedStands} ocupados`} />
        <KpiCard label="Expositores" value={String(exhibitors?.length ?? "—")} />
        <KpiCard label="Leads gerados" value="—" hint="requer Analytics Service — roadmap Fase 4" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fluxo em tempo real, heatmap e receita</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-500">
          Estes indicadores dependem do Analytics Service (stream de eventos +
          agregação) e da integração de receita com o Hi.Events, ainda não
          implementados neste scaffold — ver <code>docs/08-backlog.md</code> (Épico
          F/L) e <code>docs/09-roadmap.md</code> (Fase 2 e 4). As contagens acima já
          vêm de dados reais da API.
        </CardContent>
      </Card>
    </div>
  );
}
