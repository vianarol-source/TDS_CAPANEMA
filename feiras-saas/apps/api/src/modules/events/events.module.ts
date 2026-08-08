import { Module } from "@nestjs/common";
import { HiEventsModule } from "../hi-events/hi-events.module";
import { EventsController } from "./events.controller";
import { EventsService } from "./events.service";

@Module({
  imports: [HiEventsModule],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
