import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { RequestUser } from "../../common/auth/request-user";

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Programação da feira — suporta a pergunta "quais palestras começam em X minutos?" (docs/02-modulos.md §5). */
  listByEvent(eventId: string, startingWithinMinutes?: number) {
    const now = new Date();
    return this.prisma.session.findMany({
      where: {
        eventId,
        deletedAt: null,
        ...(startingWithinMinutes
          ? { startsAt: { gte: now, lte: new Date(now.getTime() + startingWithinMinutes * 60_000) } }
          : {}),
      },
      include: { venue: true, speakers: { include: { speaker: true } } },
      orderBy: { startsAt: "asc" },
    });
  }

  async register(sessionId: string, visitor: RequestUser) {
    const session = await this.prisma.session.findFirst({ where: { id: sessionId, deletedAt: null } });
    if (!session) throw new NotFoundException("Sessão não encontrada");

    return this.prisma.sessionRegistration.upsert({
      where: { sessionId_userProfileId: { sessionId, userProfileId: visitor.userProfileId } },
      create: { sessionId, userProfileId: visitor.userProfileId },
      update: {},
    });
  }
}
