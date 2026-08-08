import Constants from "expo-constants";
import { useEffect, useState } from "react";
import { apiFetch } from "./api";

export const DEMO_EVENT_SLUG = (Constants.expoConfig?.extra?.demoEventSlug as string) || "";

export interface DemoEvent {
  id: string;
  name: string;
  slug: string;
  startsAt: string;
  endsAt: string;
}

/**
 * Resolve a feira demo pelo slug configurado em app.json (extra.demoEventSlug).
 * Em produção o app resolveria o evento pelo ingresso do visitante (ver
 * docs/04-fluxos.md §1), não por configuração estática.
 */
export function useDemoEvent() {
  const [event, setEvent] = useState<DemoEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!DEMO_EVENT_SLUG) {
      setError("Configure extra.demoEventSlug em app.json com o slug retornado pelo seed do backend.");
      return;
    }
    apiFetch<DemoEvent>(`/events/${DEMO_EVENT_SLUG}`)
      .then(setEvent)
      .catch((err: Error) => setError(err.message));
  }, []);

  return { event, error };
}
