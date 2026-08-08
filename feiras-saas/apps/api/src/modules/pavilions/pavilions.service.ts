import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { CreatePavilionDto } from "./dto/create-pavilion.dto";
import { UpdatePavilionDto } from "./dto/update-pavilion.dto";

@Injectable()
export class PavilionsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreatePavilionDto) {
    return this.prisma.pavilion.create({ data: dto });
  }

  listByEvent(eventId: string) {
    return this.prisma.pavilion.findMany({
      where: { eventId, deletedAt: null },
      orderBy: { order: "asc" },
      include: { stands: true },
    });
  }

  async findById(id: string) {
    const pavilion = await this.prisma.pavilion.findFirst({ where: { id, deletedAt: null } });
    if (!pavilion) throw new NotFoundException("Pavilhão não encontrado");
    return pavilion;
  }

  async update(id: string, dto: UpdatePavilionDto) {
    await this.findById(id);
    return this.prisma.pavilion.update({ where: { id }, data: dto });
  }

  async softDelete(id: string) {
    await this.findById(id);
    return this.prisma.pavilion.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
