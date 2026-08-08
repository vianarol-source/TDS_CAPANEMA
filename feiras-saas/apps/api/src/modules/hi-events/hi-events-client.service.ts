import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

export interface HiEventsOrganizer {
  id: string;
  name: string;
}

export interface HiEventsEvent {
  id: string;
  title: string;
}

/**
 * Client tipado para a API REST do Hi.Events (self-hosted). Isola o
 * restante da aplicação do detalhe de integração — se o Hi.Events for
 * trocado por outro provedor de ticketing no futuro, só este arquivo muda.
 * Ver docs/01-arquitetura.md §1.1 e docs/05-api.md.
 */
@Injectable()
export class HiEventsClientService {
  private readonly logger = new Logger(HiEventsClientService.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.get<string>("HI_EVENTS_API_URL") ?? "";
    this.apiKey = this.config.get<string>("HI_EVENTS_API_KEY") ?? "";
  }

  private get isConfigured(): boolean {
    return Boolean(this.baseUrl && this.apiKey);
  }

  async createOrganizer(name: string): Promise<HiEventsOrganizer> {
    if (!this.isConfigured) {
      this.logger.warn(
        `HI_EVENTS_API_URL/API_KEY não configurados — retornando organizer simulado para "${name}" (modo dev/seed).`,
      );
      return { id: `dev-organizer-${Date.now()}`, name };
    }
    return this.request<HiEventsOrganizer>("POST", "/organizers", { name });
  }

  async createEvent(organizerId: string, title: string, startsAt: string, endsAt: string): Promise<HiEventsEvent> {
    if (!this.isConfigured) {
      this.logger.warn(
        `HI_EVENTS_API_URL/API_KEY não configurados — retornando event simulado para "${title}" (modo dev/seed).`,
      );
      return { id: `dev-event-${Date.now()}`, title };
    }
    return this.request<HiEventsEvent>("POST", `/organizers/${organizerId}/events`, {
      title,
      start_date: startsAt,
      end_date: endsAt,
    });
  }

  async getAttendeeByEmail(hiEventsEventId: string, email: string): Promise<Record<string, unknown> | null> {
    if (!this.isConfigured) return null;
    try {
      return await this.request<Record<string, unknown>>(
        "GET",
        `/events/${hiEventsEventId}/attendees?email=${encodeURIComponent(email)}`,
      );
    } catch {
      return null;
    }
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      throw new Error(`Hi.Events API respondeu ${response.status} para ${method} ${path}`);
    }
    return (await response.json()) as T;
  }
}
