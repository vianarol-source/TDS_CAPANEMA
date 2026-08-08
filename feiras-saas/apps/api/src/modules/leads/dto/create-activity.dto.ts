import { ApiProperty } from "@nestjs/swagger";
import { CrmActivityType } from "@prisma/client";
import { IsDateString, IsEnum, IsOptional, IsString } from "class-validator";

export class CreateActivityDto {
  @ApiProperty({ enum: CrmActivityType })
  @IsEnum(CrmActivityType)
  type!: CrmActivityType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  nextFollowUpAt?: string;
}
