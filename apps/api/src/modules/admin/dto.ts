import { ModerationAction, UserStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class ModerateUserDto {
  @IsEnum(UserStatus)
  status!: UserStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class ReviewReportDto {
  @IsString()
  status!: "OPEN" | "IN_REVIEW" | "ACTIONED" | "DISMISSED";

  @IsEnum(ModerationAction)
  action!: ModerationAction;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adminNotes?: string;
}
