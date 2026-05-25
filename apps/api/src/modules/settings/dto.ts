import { IsBoolean, IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateSettingsDto {
  @IsOptional()
  @IsBoolean()
  pushEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  emailEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  marketingEnabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  quietHoursStart?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  quietHoursEnd?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4096)
  firebasePushToken?: string;
}
