import { IsInt, IsOptional, IsString, Min } from "class-validator";

export class CreateCheckoutDto {
  @IsInt()
  @Min(100)
  amount!: number;

  @IsString()
  currency!: string;

  @IsOptional()
  @IsString()
  successUrl?: string;

  @IsOptional()
  @IsString()
  cancelUrl?: string;
}
