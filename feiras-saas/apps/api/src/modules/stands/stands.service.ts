import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../common/prisma/prisma.service";
import { CreateStandDto } from "./dto/create-stand.dto";
import { UpdateStandDto } from "./dto/update-stand.dto";

@Injectable()
export class StandsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateStandDto) {
    const codeTaken = await this.prisma.stand.findFirst({
      where: { eventId: dto.eventId, code: dto.code, deletedAt: null },
    });
    if (codeTaken) throw new ConflictException("Já existe um estande com este código na feira");

    return this.prisma.stand.create({
      data: { ...dto, mapPosition: dto.mapPosition as Prisma.InputJsonValue } satisfies Prisma.StandUncheckedCreateInput,
    });
  }

  listByPavilion(pavilionId: string) {
    return this.prisma.stand.findMany({
      where: { pavilionId, deletedAt: null },
      include: { exhibitor: true },
      orderBy: { code: "asc" },
    });
  }

  async findById(id: string) {
    const stand = await this.prisma.stand.findFirst({
      where: { id, deletedAt: null },
      include: { exhibitor: true, pavilion: true },
    });
    if (!stand) throw new NotFoundException("Estande não encontrado");
    return stand;
  }

  async update(id: string, dto: UpdateStandDto) {
    await this.findById(id);
    return this.prisma.stand.update({
      where: { id },
      data: { ...dto, mapPosition: dto.mapPosition as Prisma.InputJsonValue } satisfies Prisma.StandUncheckedUpdateInput,
    });
  }

  async softDelete(id: string) {
    await this.findById(id);
    return this.prisma.stand.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
