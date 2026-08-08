import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";
import { PrismaService } from "../../common/prisma/prisma.service";
import { RequestUser } from "../../common/auth/request-user";
import { HiEventsClientService } from "../hi-events/hi-events-client.service";
import { CreateOrganizationDto } from "./dto/create-organization.dto";

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hiEvents: HiEventsClientService,
  ) {}

  /** Onboarding self-service: cria a organização e já provisiona o organizer no Hi.Events — docs/04-fluxos.md §5. */
  async create(dto: CreateOrganizationDto, actor: RequestUser) {
    const existing = await this.prisma.organization.findUnique({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException("Já existe uma organização com este slug");
    }

    const hiEventsOrganizer = await this.hiEvents.createOrganizer(dto.name);

    return this.prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: { name: dto.name, slug: dto.slug },
      });

      await tx.userProfile.update({
        where: { id: actor.userProfileId },
        data: { organizationId: organization.id, role: Role.organizer },
      });

      await tx.identityLink.upsert({
        where: { userProfileId: actor.userProfileId },
        create: { userProfileId: actor.userProfileId, hiEventsOrganizerId: hiEventsOrganizer.id },
        update: { hiEventsOrganizerId: hiEventsOrganizer.id },
      });

      return organization;
    });
  }

  async findById(id: string) {
    const organization = await this.prisma.organization.findUnique({ where: { id } });
    if (!organization) throw new NotFoundException("Organização não encontrada");
    return organization;
  }
}
