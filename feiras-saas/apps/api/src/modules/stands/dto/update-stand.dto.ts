import { OmitType, PartialType } from "@nestjs/swagger";
import { CreateStandDto } from "./create-stand.dto";

export class UpdateStandDto extends PartialType(OmitType(CreateStandDto, ["eventId"] as const)) {}
