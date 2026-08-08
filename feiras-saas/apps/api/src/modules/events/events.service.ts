import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { RequestUser } from "../../common/auth/request-user";
import { HiEventsClientService } from "../hi-events/hi-events-client.service";
import { CreateEventDto } from "./dto/create-event.dto";

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hiEvents: HiEventsClientService,
  ) {}

  /** Cria a feira: registro local + Event espelhado no Hi.Events — docs/04-fluxos.md §5. */
  async create(dto: CreateEventDto, actor: RequestUser) {
    if (!actor.organizationId) {
      throw new ForbiddenException("Usuário não pertence a nenhuma organização");
    }

    const existing = await this.prisma.event.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException("Já existe uma feira com este slug");

    const identityLink = await this.prisma.identityLink.findUnique({
      where: { userProfileId: actor.userProfileId },
    });
    if (!identityLink?.hiEventsOrganizerId) {
      throw new ForbiddenException("Organização sem organizer vinculado no Hi.Events");
    }

    const hiEvent = await this.hiEvents.createEvent(
      identityLink.hiEventsOrganizerId,
      dto.name,
      dto.startsAt,
      dto.endsAt,
    );

    return this.prisma.event.create({
      data: {
        organizationId: actor.organizationId,
        hiEventsEventId: hiEvent.id,
        name: dto.name,
        slug: dto.slug,
        startsAt: new Date(dto.startsAt),
        endsAt: new Date(dto.endsAt),
      },
    });
  }

  async findBySlug(slug: string) {
    const event = await this.prisma.event.findUnique({ where: { slug } });
    if (!event) throw new NotFoundException("Feira não encontrada");
    return event;
  }

  async listByOrganization(organizationId: string) {
    return this.prisma.event.findMany({
      where: { organizationId },
      orderBy: { startsAt: "desc" },
    });
  }
}
