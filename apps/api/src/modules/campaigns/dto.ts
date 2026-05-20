import { Type } from "class-transformer";
import { ApplicationStatus, MainPlatform } from "@prisma/client";
import { ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsInt, IsOptional, IsString, IsUrl, MaxLength, Min } from "class-validator";

export class CreateCampaignDto {
  @IsString()
  @MaxLength(90)
  title!: string;

  @IsString()
  @MaxLength(200)
  description!: string;

  @IsArray()
  @ArrayMaxSize(3)
  categories!: string[];

  @IsOptional()
  @IsArray()
  requirements?: string[];

  @IsOptional()
  @IsBoolean()
  isBarter?: boolean;

  @IsOptional()
  @IsBoolean()
  isPaid?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  budgetMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  budgetMax?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  requiredFollowerMin?: number;

  @IsOptional()
  @IsString()
  requiredRankKey?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(MainPlatform, { each: true })
  requiredPlatforms?: MainPlatform[];

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  externalLinks?: string[];
}

export class CampaignQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  sort?: "newest" | "popular" | "budget";
}

export class ApplyCampaignDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  pitch?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  proposedRate?: number;

  @IsOptional()
  @IsArray()
  deliverables?: string[];
}

export class ApplicationQueryDto {
  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  rank?: string;

  @IsOptional()
  @IsEnum(MainPlatform)
  platform?: MainPlatform;

  @IsOptional()
  @IsString()
  sort?: "newest" | "reach" | "rate";
}

export class UpdateApplicationStatusDto {
  @IsEnum(ApplicationStatus)
  status!: ApplicationStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  ownerNotes?: string;
}
