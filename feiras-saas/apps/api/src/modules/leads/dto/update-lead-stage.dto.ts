import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class UpdateLeadStageDto {
  @ApiProperty()
  @IsUUID()
  pipelineStageId!: string;
}
