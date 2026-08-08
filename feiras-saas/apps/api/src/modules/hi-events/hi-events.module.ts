import { Module } from "@nestjs/common";
import { HiEventsClientService } from "./hi-events-client.service";
import { HiEventsWebhookController } from "./hi-events-webhook.controller";

@Module({
  controllers: [HiEventsWebhookController],
  providers: [HiEventsClientService],
  exports: [HiEventsClientService],
})
export class HiEventsModule {}
