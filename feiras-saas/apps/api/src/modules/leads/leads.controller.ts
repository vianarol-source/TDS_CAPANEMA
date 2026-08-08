import { Body, Controller, Get, Header, Param, Patch, Post, Query, Res } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import { Role } from "@prisma/client";
import { Roles } from "../../common/auth/roles.decorator";
import { CurrentUser } from "../../common/auth/current-user.decorator";
import { RequestUser } from "../../common/auth/request-user";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { UpdateLeadStageDto } from "./dto/update-lead-stage.dto";
import { CreateActivityDto } from "./dto/create-activity.dto";
import { LeadsService } from "./leads.service";

@ApiTags("leads")
@ApiBearerAuth()
@Controller()
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Post("leads")
  @Roles(Role.visitor)
  capture(@Body() dto: CreateLeadDto, @CurrentUser() user: RequestUser) {
    return this.leads.capture(dto, user);
  }

  @Get("exhibitors/:id/leads")
  @Roles(Role.exhibitor, Role.exhibitor_staff, Role.organizer, Role.admin)
  list(@Param("id") exhibitorId: string, @Query("stage") stage?: string) {
    return this.leads.listByExhibitor(exhibitorId, stage);
  }

  @Get("exhibitors/:id/leads/export")
  @Roles(Role.exhibitor, Role.exhibitor_staff, Role.organizer, Role.admin)
  @Header("Content-Type", "text/csv")
  @Header("Content-Disposition", 'attachment; filename="leads.csv"')
  async export(@Param("id") exhibitorId: string, @Res({ passthrough: true }) res: Response) {
    return this.leads.exportCsv(exhibitorId);
  }

  @Get("exhibitors/:id/pipeline")
  @Roles(Role.exhibitor, Role.exhibitor_staff, Role.organizer, Role.admin)
  pipeline(@Param("id") exhibitorId: string) {
    return this.leads.pipeline(exhibitorId);
  }

  @Patch("leads/:id/stage")
  @Roles(Role.exhibitor, Role.exhibitor_staff)
  updateStage(@Param("id") id: string, @Body() dto: UpdateLeadStageDto) {
    return this.leads.updateStage(id, dto);
  }

  @Post("leads/:id/activities")
  @Roles(Role.exhibitor, Role.exhibitor_staff)
  addActivity(@Param("id") id: string, @Body() dto: CreateActivityDto, @CurrentUser() user: RequestUser) {
    return this.leads.addActivity(id, dto, user);
  }

  @Get("leads/:id/activities")
  @Roles(Role.exhibitor, Role.exhibitor_staff, Role.organizer, Role.admin)
  listActivities(@Param("id") id: string) {
    return this.leads.listActivities(id);
  }
}
