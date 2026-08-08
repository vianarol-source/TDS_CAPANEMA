import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { RequestUser } from "../../common/auth/request-user";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { UpdateLeadStageDto } from "./dto/update-lead-stage.dto";
import { CreateActivityDto } from "./dto/create-activity.dto";

@Injectable()
export class LeadsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Captura de lead por scan de QR do estande — docs/04-fluxos.md §2.
   * A qualificação por IA (AI Service) é publicada de forma assíncrona em
   * produção; aqui o campo fica pronto para ser preenchido pelo pipeline
   * de IA descrito em docs/02-modulos.md §5.
   */
  async capture(dto: CreateLeadDto, visitor: RequestUser) {
    const stand = await this.prisma.stand.findFirst({
      where: { id: dto.standId, deletedAt: null },
    });
    if (!stand) throw new NotFoundException("Estande não encontrado");
    if (!stand.exhibitorId) throw new BadRequestException("Estande ainda não possui expositor vinculado");

    const firstStage = await this.prisma.crmPipelineStage.findFirst({
      where: { exhibitorId: stand.exhibitorId },
      orderBy: { order: "asc" },
    });

    const lead = await this.prisma.lead.create({
      data: {
        exhibitorId: stand.exhibitorId,
        standId: stand.id,
        userProfileId: visitor.userProfileId,
        source: dto.source,
        pipelineStageId: firstStage?.id,
      },
    });

    await this.creditGamificationPoints(visitor.userProfileId, stand.eventId);

    return lead;
  }

  /** Publica em `points_ledger` se o evento tiver uma regra para lead.captured — docs/02-modulos.md §6. */
  private async creditGamificationPoints(userProfileId: string, eventId: string) {
    const rule = await this.prisma.pointRule.findFirst({ where: { eventId, action: "stand.visited" } });
    if (!rule) return;
    await this.prisma.pointsLedger.create({
      data: { userProfileId, eventId, delta: rule.points, reason: "stand.visited" },
    });
  }

  async listByExhibitor(exhibitorId: string, stageId?: string) {
    return this.prisma.lead.findMany({
      where: { exhibitorId, ...(stageId ? { pipelineStageId: stageId } : {}) },
      include: { userProfile: true, stand: true, pipelineStage: true },
      orderBy: { capturedAt: "desc" },
    });
  }

  async exportCsv(exhibitorId: string): Promise<string> {
    const leads = await this.listByExhibitor(exhibitorId);
    const header = "email,nome,estande,estagio,capturadoEm,scoreQualificacao";
    const rows = leads.map((lead) =>
      [
        lead.userProfile.email,
        lead.userProfile.fullName ?? "",
        lead.stand?.code ?? "",
        lead.pipelineStage?.name ?? "",
        lead.capturedAt.toISOString(),
        lead.qualificationScore ?? "",
      ]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(","),
    );
    return [header, ...rows].join("\n");
  }

  async pipeline(exhibitorId: string) {
    return this.prisma.crmPipelineStage.findMany({
      where: { exhibitorId },
      orderBy: { order: "asc" },
      include: { leads: { include: { userProfile: true } } },
    });
  }

  async updateStage(leadId: string, dto: UpdateLeadStageDto) {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException("Lead não encontrado");
    return this.prisma.lead.update({ where: { id: leadId }, data: { pipelineStageId: dto.pipelineStageId } });
  }

  async addActivity(leadId: string, dto: CreateActivityDto, actor: RequestUser) {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException("Lead não encontrado");

    const staff = await this.prisma.exhibitorStaff.findFirst({
      where: { exhibitorId: lead.exhibitorId, userProfileId: actor.userProfileId },
    });

    return this.prisma.crmActivity.create({
      data: {
        leadId,
        type: dto.type,
        content: dto.content,
        nextFollowUpAt: dto.nextFollowUpAt ? new Date(dto.nextFollowUpAt) : undefined,
        authorStaffId: staff?.id,
      },
    });
  }

  listActivities(leadId: string) {
    return this.prisma.crmActivity.findMany({ where: { leadId }, orderBy: { createdAt: "desc" } });
  }
}
