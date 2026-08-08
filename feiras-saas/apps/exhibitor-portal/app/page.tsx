"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { DEMO_EXHIBITOR_ID } from "@/lib/config";
import { KpiCard } from "@/components/kpi-card";
import { Card } from "@/components/ui/card";

interface Lead {
  id: string;
  capturedAt: string;
  pipelineStage: { name: string } | null;
}

export default function DashboardPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!DEMO_EXHIBITOR_ID) {
      setError("Defina NEXT_PUBLIC_DEMO_EXHIBITOR_ID em .env.local.");
      return;
    }
    apiFetch<Lead[]>(`/exhibitors/${DEMO_EXHIBITOR_ID}/leads`)
      .then(setLeads)
      .catch((err: Error) => setError(err.message));
  }, []);

  const today = new Date().toDateString();
  const leadsToday = leads?.filter((lead) => new Date(lead.capturedAt).toDateString() === today).length ?? 0;
  const leadsClosed = leads?.filter((lead) => lead.pipelineStage?.name === "Fechado").length ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {error && <Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</Card>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <KpiCard label="Leads hoje" value={String(leadsToday)} />
        <KpiCard label="Total de leads" value={String(leads?.length ?? "—")} />
        <KpiCard label="Negócios fechados" value={String(leadsClosed)} />
        <KpiCard label="Score médio" value="—" hint="requer AI Service — roadmap Fase 3" />
      </div>
    </div>
  );
}
