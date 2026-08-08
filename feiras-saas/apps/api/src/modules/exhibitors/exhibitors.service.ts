import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { CreateExhibitorDto } from "./dto/create-exhibitor.dto";
import { UpdateExhibitorDto } from "./dto/update-exhibitor.dto";
import { CreateProductDto } from "./dto/create-product.dto";

@Injectable()
export class ExhibitorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateExhibitorDto) {
    const { categoryIds, ...data } = dto;
    return this.prisma.exhibitor.create({
      data: {
        ...data,
        categories: categoryIds
          ? { create: categoryIds.map((categoryId) => ({ categoryId })) }
          : undefined,
      },
      include: { categories: { include: { category: true } } },
    });
  }

  listByEvent(eventId: string, search?: string) {
    return this.prisma.exhibitor.findMany({
      where: {
        eventId,
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { tradeName: { contains: search, mode: "insensitive" } },
                { legalName: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { stand: true, categories: { include: { category: true } } },
      orderBy: { tradeName: "asc" },
    });
  }

  async findById(id: string) {
    const exhibitor = await this.prisma.exhibitor.findFirst({
      where: { id, deletedAt: null },
      include: { stand: true, products: true, categories: { include: { category: true } } },
    });
    if (!exhibitor) throw new NotFoundException("Expositor não encontrado");
    return exhibitor;
  }

  async update(id: string, dto: UpdateExhibitorDto) {
    await this.findById(id);
    const { categoryIds, ...data } = dto;

    return this.prisma.$transaction(async (tx) => {
      if (categoryIds) {
        await tx.exhibitorCategory.deleteMany({ where: { exhibitorId: id } });
        await tx.exhibitorCategory.createMany({
          data: categoryIds.map((categoryId) => ({ exhibitorId: id, categoryId })),
        });
      }
      return tx.exhibitor.update({ where: { id }, data });
    });
  }

  async softDelete(id: string) {
    await this.findById(id);
    return this.prisma.exhibitor.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async addProduct(exhibitorId: string, dto: CreateProductDto) {
    await this.findById(exhibitorId);
    return this.prisma.product.create({ data: { ...dto, exhibitorId } });
  }

  listProducts(exhibitorId: string) {
    return this.prisma.product.findMany({ where: { exhibitorId, deletedAt: null } });
  }
}
