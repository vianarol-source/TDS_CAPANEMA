import { Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "../../common/auth/roles.decorator";
import { CurrentUser } from "../../common/auth/current-user.decorator";
import { RequestUser } from "../../common/auth/request-user";
import { SessionsService } from "./sessions.service";

@ApiTags("sessions")
@ApiBearerAuth()
@Controller()
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @Get("events/:eventId/sessions")
  list(@Param("eventId") eventId: string, @Query("startingWithinMinutes") startingWithinMinutes?: string) {
    return this.sessions.listByEvent(eventId, startingWithinMinutes ? Number(startingWithinMinutes) : undefined);
  }

  @Post("sessions/:id/register")
  @Roles(Role.visitor)
  register(@Param("id") id: string, @CurrentUser() user: RequestUser) {
    return this.sessions.register(id, user);
  }
}
