import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateStandDto {
  @ApiProperty()
  @IsUUID()
  eventId!: string;

  @ApiProperty()
  @IsUUID()
  pavilionId!: string;

  @ApiProperty({ example: "A-101" })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  exhibitorId?: string;

  @ApiProperty({ required: false, example: 24 })
  @IsOptional()
  @IsNumber()
  areaSqm?: number;

  @ApiProperty({ required: false, description: "GeoJSON point/polygon" })
  @IsOptional()
  @IsObject()
  mapPosition?: Record<string, unknown>;
}
