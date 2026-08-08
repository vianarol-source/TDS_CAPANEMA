import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, Matches } from "class-validator";

export class CreateOrganizationDto {
  @ApiProperty({ example: "Feira Brasil Agro" })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: "feira-brasil-agro" })
  @IsString()
  @Matches(/^[a-z0-9-]+$/, { message: "slug deve conter apenas letras minúsculas, números e hífen" })
  slug!: string;
}
