import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "../../common/auth/roles.decorator";
import { CreateExhibitorDto } from "./dto/create-exhibitor.dto";
import { UpdateExhibitorDto } from "./dto/update-exhibitor.dto";
import { CreateProductDto } from "./dto/create-product.dto";
import { ExhibitorsService } from "./exhibitors.service";

@ApiTags("exhibitors")
@ApiBearerAuth()
@Controller()
export class ExhibitorsController {
  constructor(private readonly exhibitors: ExhibitorsService) {}

  @Post("exhibitors")
  @Roles(Role.organizer, Role.admin)
  create(@Body() dto: CreateExhibitorDto) {
    return this.exhibitors.create(dto);
  }

  @Get("events/:eventId/exhibitors")
  listByEvent(@Param("eventId") eventId: string, @Query("search") search?: string) {
    return this.exhibitors.listByEvent(eventId, search);
  }

  @Get("exhibitors/:id")
  findById(@Param("id") id: string) {
    return this.exhibitors.findById(id);
  }

  @Patch("exhibitors/:id")
  @Roles(Role.organizer, Role.admin, Role.exhibitor)
  update(@Param("id") id: string, @Body() dto: UpdateExhibitorDto) {
    return this.exhibitors.update(id, dto);
  }

  @Delete("exhibitors/:id")
  @Roles(Role.organizer, Role.admin)
  remove(@Param("id") id: string) {
    return this.exhibitors.softDelete(id);
  }

  @Post("exhibitors/:id/products")
  @Roles(Role.organizer, Role.admin, Role.exhibitor, Role.exhibitor_staff)
  addProduct(@Param("id") id: string, @Body() dto: CreateProductDto) {
    return this.exhibitors.addProduct(id, dto);
  }

  @Get("exhibitors/:id/products")
  listProducts(@Param("id") id: string) {
    return this.exhibitors.listProducts(id);
  }
}
