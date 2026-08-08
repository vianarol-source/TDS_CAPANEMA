"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

interface Exhibitor {
  id: string;
  tradeName: string;
  legalName: string;
  stand: { code: string } | null;
}

const DEMO_EVENT_ID = process.env.NEXT_PUBLIC_DEMO_EVENT_ID ?? "";

export default function ExhibitorsPage() {
  const [exhibitors, setExhibitors] = useState<Exhibitor[] | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!DEMO_EVENT_ID) {
      setError("Defina NEXT_PUBLIC_DEMO_EVENT_ID em .env.local (id da feira retornado pelo seed).");
      return;
    }
    const query = search ? `&search=${encodeURIComponent(search)}` : "";
    apiFetch<Exhibitor[]>(`/events/${DEMO_EVENT_ID}/exhibitors?${query}`)
      .then(setExhibitors)
      .catch((err: Error) => setError(err.message));
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Expositores</h1>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nome…"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
        />
      </div>

      {error && <Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</Card>}

      <Card>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Nome fantasia</th>
              <th className="px-5 py-3 font-medium">Razão social</th>
              <th className="px-5 py-3 font-medium">Estande</th>
            </tr>
          </thead>
          <tbody>
            {exhibitors?.map((exhibitor) => (
              <tr key={exhibitor.id} className="border-b border-slate-50 last:border-0">
                <td className="px-5 py-3">{exhibitor.tradeName}</td>
                <td className="px-5 py-3 text-slate-500">{exhibitor.legalName}</td>
                <td className="px-5 py-3 text-slate-500">{exhibitor.stand?.code ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {exhibitors && exhibitors.length === 0 && (
          <p className="px-5 py-4 text-sm text-slate-500">Nenhum expositor encontrado.</p>
        )}
      </Card>
    </div>
  );
}
