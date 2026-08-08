import { Module } from "@nestjs/common";
import { StandsController } from "./stands.controller";
import { StandsService } from "./stands.service";

@Module({
  controllers: [StandsController],
  providers: [StandsService],
  exports: [StandsService],
})
export class StandsModule {}
