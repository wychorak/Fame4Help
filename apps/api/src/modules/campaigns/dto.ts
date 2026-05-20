import { Type } from "class-transformer";
import { ArrayMaxSize, IsArray, IsBoolean, IsInt, IsOptional, IsString, IsUrl, MaxLength, Min } from "class-validator";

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
}
