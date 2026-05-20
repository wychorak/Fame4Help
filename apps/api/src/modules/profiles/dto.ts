import { MainPlatform, RateBand } from "@prisma/client";
import { ArrayMaxSize, IsArray, IsEmail, IsEnum, IsInt, IsOptional, IsString, IsUrl, MaxLength, Min } from "class-validator";

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(40)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  username?: string;

  @IsOptional()
  @IsEnum(MainPlatform)
  mainPlatform?: MainPlatform;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsEnum(RateBand)
  rateBand?: RateBand;

  @IsOptional()
  @IsInt()
  @Min(0)
  followerCount?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3)
  categories?: string[];

  @IsOptional()
  @IsString()
  profileTheme?: string;
}

export class AddSocialLinkDto {
  @IsString()
  platform!: string;

  @IsUrl()
  url!: string;
}

export class AddAchievementDto {
  @IsString()
  @MaxLength(80)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  description?: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
