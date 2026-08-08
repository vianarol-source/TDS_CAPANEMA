import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Min } from "class-validator";

export class CreatePavilionDto {
  @ApiProperty()
  @IsUUID()
  eventId!: string;

  @ApiProperty({ example: "Pavilhão A" })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ required: false, example: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  mapLayerId?: string;
}
