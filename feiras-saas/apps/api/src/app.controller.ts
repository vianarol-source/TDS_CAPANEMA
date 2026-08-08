import { Controller, Get } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import { Public } from "./common/auth/public.decorator";

@ApiExcludeController()
@Controller()
export class AppController {
  @Public()
  @Get("health")
  health() {
    return { status: "ok", service: "feiras-saas-api" };
  }
}
