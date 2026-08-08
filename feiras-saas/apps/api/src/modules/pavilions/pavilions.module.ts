import { Module } from "@nestjs/common";
import { PavilionsController } from "./pavilions.controller";
import { PavilionsService } from "./pavilions.service";

@Module({
  controllers: [PavilionsController],
  providers: [PavilionsService],
  exports: [PavilionsService],
})
export class PavilionsModule {}
