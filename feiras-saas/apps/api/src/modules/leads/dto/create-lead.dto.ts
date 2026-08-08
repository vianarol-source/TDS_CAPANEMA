import { ApiProperty } from "@nestjs/swagger";
import { LeadSource } from "@prisma/client";
import { IsEnum, IsOptional, IsUUID } from "class-validator";

export class CreateLeadDto {
  @ApiProperty({ description: "Estande cujo QR foi escaneado" })
  @IsUUID()
  standId!: string;

  @ApiProperty({ enum: LeadSource, required: false, default: LeadSource.qr_scan })
  @IsOptional()
  @IsEnum(LeadSource)
  source?: LeadSource;
}
