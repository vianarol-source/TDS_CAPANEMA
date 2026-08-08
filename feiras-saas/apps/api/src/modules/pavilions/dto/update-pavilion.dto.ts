import { PartialType, OmitType } from "@nestjs/swagger";
import { CreatePavilionDto } from "./create-pavilion.dto";

export class UpdatePavilionDto extends PartialType(OmitType(CreatePavilionDto, ["eventId"] as const)) {}
