import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "../../common/auth/roles.decorator";
import { CreateStandDto } from "./dto/create-stand.dto";
import { UpdateStandDto } from "./dto/update-stand.dto";
import { StandsService } from "./stands.service";

@ApiTags("stands")
@ApiBearerAuth()
@Controller("stands")
export class StandsController {
  constructor(private readonly stands: StandsService) {}

  @Post()
  @Roles(Role.organizer, Role.admin)
  create(@Body() dto: CreateStandDto) {
    return this.stands.create(dto);
  }

  @Get()
  list(@Query("pavilionId") pavilionId: string) {
    return this.stands.listByPavilion(pavilionId);
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.stands.findById(id);
  }

  @Patch(":id")
  @Roles(Role.organizer, Role.admin)
  update(@Param("id") id: string, @Body() dto: UpdateStandDto) {
    return this.stands.update(id, dto);
  }

  @Delete(":id")
  @Roles(Role.organizer, Role.admin)
  remove(@Param("id") id: string) {
    return this.stands.softDelete(id);
  }
}
