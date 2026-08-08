import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "../../common/auth/roles.decorator";
import { CurrentUser } from "../../common/auth/current-user.decorator";
import { RequestUser } from "../../common/auth/request-user";
import { CreateEventDto } from "./dto/create-event.dto";
import { EventsService } from "./events.service";

@ApiTags("events")
@ApiBearerAuth()
@Controller("events")
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Post()
  @Roles(Role.organizer, Role.admin)
  create(@Body() dto: CreateEventDto, @CurrentUser() user: RequestUser) {
    return this.events.create(dto, user);
  }

  @Get()
  list(@Query("organizationId") organizationId: string) {
    return this.events.listByOrganization(organizationId);
  }

  @Get(":slug")
  findBySlug(@Param("slug") slug: string) {
    return this.events.findBySlug(slug);
  }
}
