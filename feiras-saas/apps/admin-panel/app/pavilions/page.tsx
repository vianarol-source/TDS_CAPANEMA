"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

interface Stand {
  id: string;
  code: string;
}

interface Pavilion {
  id: string;
  name: string;
  order: number;
  stands: Stand[];
}

const DEMO_EVENT_ID = process.env.NEXT_PUBLIC_DEMO_EVENT_ID ?? "";

export default function PavilionsPage() {
  const [pavilions, setPavilions] = useState<Pavilion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!DEMO_EVENT_ID) {
      setError("Defina NEXT_PUBLIC_DEMO_EVENT_ID em .env.local (id da feira retornado pelo seed).");
      return;
    }
    apiFetch<Pavilion[]>(`/pavilions?eventId=${DEMO_EVENT_ID}`)
      .then(setPavilions)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pavilhões e estandes</h1>
      </div>

      {error && <Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</Card>}

      {!error && !pavilions && <p className="text-sm text-slate-500">Carregando…</p>}

      {pavilions && pavilions.length === 0 && (
        <p className="text-sm text-slate-500">Nenhum pavilhão cadastrado ainda.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {pavilions?.map((pavilion) => (
          <Card key={pavilion.id}>
            <CardContent>
              <h2 className="font-semibold">{pavilion.name}</h2>
              <p className="mt-1 text-xs text-slate-500">{pavilion.stands.length} estande(s)</p>
              <ul className="mt-2 flex flex-wrap gap-1">
                {pavilion.stands.map((stand) => (
                  <li key={stand.id} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {stand.code}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
