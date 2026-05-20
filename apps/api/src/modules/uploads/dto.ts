import { IsInt, IsString, Max, Min } from "class-validator";

export class PresignUploadDto {
  @IsString()
  fileName!: string;

  @IsString()
  mimeType!: string;

  @IsInt()
  @Min(1)
  @Max(10 * 1024 * 1024)
  byteSize!: number;
}
