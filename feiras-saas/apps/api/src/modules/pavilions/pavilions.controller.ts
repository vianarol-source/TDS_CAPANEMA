import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "../../common/auth/roles.decorator";
import { CreatePavilionDto } from "./dto/create-pavilion.dto";
import { UpdatePavilionDto } from "./dto/update-pavilion.dto";
import { PavilionsService } from "./pavilions.service";

@ApiTags("pavilions")
@ApiBearerAuth()
@Controller("pavilions")
export class PavilionsController {
  constructor(private readonly pavilions: PavilionsService) {}

  @Post()
  @Roles(Role.organizer, Role.admin)
  create(@Body() dto: CreatePavilionDto) {
    return this.pavilions.create(dto);
  }

  @Get()
  list(@Query("eventId") eventId: string) {
    return this.pavilions.listByEvent(eventId);
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.pavilions.findById(id);
  }

  @Patch(":id")
  @Roles(Role.organizer, Role.admin)
  update(@Param("id") id: string, @Body() dto: UpdatePavilionDto) {
    return this.pavilions.update(id, dto);
  }

  @Delete(":id")
  @Roles(Role.organizer, Role.admin)
  remove(@Param("id") id: string) {
    return this.pavilions.softDelete(id);
  }
}
