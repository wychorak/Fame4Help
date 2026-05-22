import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { AuthUser, CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { ConversationSafetyDto, CreateConversationDto, SendMessageDto } from "./dto";
import { MessagingService } from "./messaging.service";

@UseGuards(JwtAuthGuard)
@Controller("conversations")
export class MessagingController {
  constructor(private readonly messaging: MessagingService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.messaging.list(user.sub);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateConversationDto) {
    return this.messaging.create(user.sub, dto);
  }

  @Get(":id/messages")
  messages(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.messaging.messages(id, user.sub);
  }

  @Post(":id/messages")
  send(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: SendMessageDto) {
    return this.messaging.send(id, user.sub, dto);
  }

  @Post(":id/read")
  read(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.messaging.markRead(id, user.sub);
  }

  @Post(":id/mute")
  mute(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: ConversationSafetyDto) {
    return this.messaging.setMuted(id, user.sub, dto.enabled ?? true);
  }

  @Post(":id/block")
  block(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: ConversationSafetyDto) {
    return this.messaging.setBlocked(id, user.sub, dto.enabled ?? true);
  }
}
