import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { PrismaModule } from "./common/prisma/prisma.module";
import { AuthModule } from "./common/auth/auth.module";
import { OrganizationsModule } from "./modules/organizations/organizations.module";
import { EventsModule } from "./modules/events/events.module";
import { PavilionsModule } from "./modules/pavilions/pavilions.module";
import { StandsModule } from "./modules/stands/stands.module";
import { ExhibitorsModule } from "./modules/exhibitors/exhibitors.module";
import { LeadsModule } from "./modules/leads/leads.module";
import { SessionsModule } from "./modules/sessions/sessions.module";
import { HiEventsModule } from "./modules/hi-events/hi-events.module";
import { AppController } from "./app.controller";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === "production" ? "info" : "debug",
        autoLogging: true,
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    AuthModule,
    HiEventsModule,
    OrganizationsModule,
    EventsModule,
    PavilionsModule,
    StandsModule,
    ExhibitorsModule,
    LeadsModule,
    SessionsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
