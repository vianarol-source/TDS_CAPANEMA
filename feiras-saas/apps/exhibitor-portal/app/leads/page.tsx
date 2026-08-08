"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import { DEMO_EXHIBITOR_ID } from "@/lib/config";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1";

interface Lead {
  id: string;
  source: string;
  capturedAt: string;
  qualificationScore: number | null;
  userProfile: { email: string; fullName: string | null };
  stand: { code: string } | null;
  pipelineStage: { name: string } | null;
}

export default function LeadsPage() {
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

  async function handleExport() {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    const response = await fetch(`${API_URL}/exhibitors/${DEMO_EXHIBITOR_ID}/leads/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "leads.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Leads</h1>
        <Button onClick={handleExport}>Exportar CSV</Button>
      </div>

      {error && <Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</Card>}

      <Card>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Visitante</th>
              <th className="px-5 py-3 font-medium">Origem</th>
              <th className="px-5 py-3 font-medium">Estágio</th>
              <th className="px-5 py-3 font-medium">Capturado em</th>
            </tr>
          </thead>
          <tbody>
            {leads?.map((lead) => (
              <tr key={lead.id} className="border-b border-slate-50 last:border-0">
                <td className="px-5 py-3">{lead.userProfile.fullName ?? lead.userProfile.email}</td>
                <td className="px-5 py-3 text-slate-500">{lead.source}</td>
                <td className="px-5 py-3 text-slate-500">{lead.pipelineStage?.name ?? "—"}</td>
                <td className="px-5 py-3 text-slate-500">{new Date(lead.capturedAt).toLocaleString("pt-BR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads && leads.length === 0 && <p className="px-5 py-4 text-sm text-slate-500">Nenhum lead capturado ainda.</p>}
      </Card>
    </div>
  );
}
