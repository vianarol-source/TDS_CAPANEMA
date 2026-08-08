"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { DEMO_EXHIBITOR_ID } from "@/lib/config";
import { Card } from "@/components/ui/card";

interface Stage {
  id: string;
  name: string;
  order: number;
  leads: Array<{ id: string; userProfile: { email: string; fullName: string | null } }>;
}

export default function CrmPage() {
  const [stages, setStages] = useState<Stage[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!DEMO_EXHIBITOR_ID) {
      setError("Defina NEXT_PUBLIC_DEMO_EXHIBITOR_ID em .env.local.");
      return;
    }
    apiFetch<Stage[]>(`/exhibitors/${DEMO_EXHIBITOR_ID}/pipeline`)
      .then(setStages)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">CRM — Funil de vendas</h1>
      <p className="max-w-2xl text-sm text-slate-500">
        Drag-and-drop entre colunas, notas e automações de follow-up são o
        próximo passo (Épico K, <code>docs/08-backlog.md</code>). Esta versão
        já lista os leads reais por estágio.
      </p>

      {error && <Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</Card>}

      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${stages?.length || 5}, minmax(200px, 1fr))` }}>
        {stages?.map((stage) => (
          <div key={stage.id} className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-600">{stage.name}</h2>
            <div className="space-y-2">
              {stage.leads.map((lead) => (
                <Card key={lead.id} className="p-3 text-sm">
                  {lead.userProfile.fullName ?? lead.userProfile.email}
                </Card>
              ))}
              {stage.leads.length === 0 && <p className="text-xs text-slate-400">Vazio</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
