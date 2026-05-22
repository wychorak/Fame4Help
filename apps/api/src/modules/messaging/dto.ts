import { IsBoolean, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";

export class CreateConversationDto {
  @IsUUID()
  participantId!: string;

  @IsOptional()
  @IsUUID()
  campaignId?: string;
}

export class SendMessageDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  body?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

export class ConversationSafetyDto {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
