import { ApiProperty } from "@nestjs/swagger";
import { ArrayUnique, IsArray, IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateExhibitorDto {
  @ApiProperty()
  @IsUUID()
  eventId!: string;

  @ApiProperty({ example: "Agro Máquinas Ltda." })
  @IsString()
  @IsNotEmpty()
  legalName!: string;

  @ApiProperty({ example: "AgroMax" })
  @IsString()
  @IsNotEmpty()
  tradeName!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  categoryIds?: string[];
}
