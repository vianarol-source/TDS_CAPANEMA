import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsString, Matches } from "class-validator";

export class CreateEventDto {
  @ApiProperty({ example: "Feira Brasil Agro 2027" })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: "feira-brasil-agro-2027" })
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  slug!: string;

  @ApiProperty()
  @IsDateString()
  startsAt!: string;

  @ApiProperty()
  @IsDateString()
  endsAt!: string;
}
