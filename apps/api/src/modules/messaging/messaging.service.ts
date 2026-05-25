import { BadRequestException, Injectable } from "@nestjs/common";
import { ContentModerationService } from "../moderation/content-moderation.service";
import { NotificationsService } from "../notifications/notifications.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateConversationDto, SendMessageDto } from "./dto";

@Injectable()
export class MessagingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moderation: ContentModerationService,
    private readonly notifications: NotificationsService
  ) {}

  list(userId: string) {
    return this.prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      include: {
        participants: { include: { user: { include: { profile: true } } } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 }
      },
      orderBy: { updatedAt: "desc" }
    });
  }

  create(userId: string, dto: CreateConversationDto) {
    if (userId === dto.participantId) throw new BadRequestException("Cannot start a conversation with yourself.");
    return this.prisma.conversation.create({
      data: {
        ...(dto.campaignId ? { campaign: { connect: { id: dto.campaignId } } } : {}),
        participants: {
          create: [{ userId, folder: "MAIN" }, { userId: dto.participantId, folder: "NEW" }]
        }
      },
      include: { participants: true }
    });
  }

  messages(conversationId: string, userId: string) {
    return this.prisma.message.findMany({
      where: {
        conversationId,
        conversation: { participants: { some: { userId } } }
      },
      include: { receipts: true },
      orderBy: { createdAt: "asc" },
      take: 100
    });
  }

  async isParticipant(conversationId: string, userId: string) {
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
      select: { id: true }
    });
    return Boolean(participant);
  }

  async send(conversationId: string, senderId: string, dto: SendMessageDto) {
    if (!dto.body && !dto.imageUrl) throw new BadRequestException("Message requires text or image.");
    this.moderation.scanOrThrow("message", [dto.body]);
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: senderId } }
    });
    if (!participant) throw new BadRequestException("You are not a participant in this conversation.");
    if (participant.blockedAt) throw new BadRequestException("Conversation is blocked.");
    const message = await this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        body: dto.body ?? null,
        imageUrl: dto.imageUrl ?? null
      },
      include: {
        conversation: {
          include: {
            participants: {
              where: { userId: { not: senderId }, blockedAt: null, mutedAt: null },
              select: { userId: true }
            },
            campaign: { select: { title: true } }
          }
        },
        sender: { include: { profile: { select: { username: true } } } }
      }
    });
    const senderName = message.sender.profile?.username ?? "Fame4Help user";
    await Promise.all(
      message.conversation.participants.map((recipient) =>
        this.notifications.notifyUser({
          userId: recipient.userId,
          type: "message.created",
          title: `New message from ${senderName}`,
          body: message.body ?? "Sent an image.",
          data: {
            conversationId,
            messageId: message.id,
            ...(message.conversation.campaign?.title ? { campaignTitle: message.conversation.campaign.title } : {})
          }
        })
      )
    );
    return message;
  }

  markRead(conversationId: string, userId: string) {
    return this.prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date(), folder: "MAIN" }
    });
  }

  setMuted(conversationId: string, userId: string, muted: boolean) {
    return this.prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { mutedAt: muted ? new Date() : null }
    });
  }

  setBlocked(conversationId: string, userId: string, blocked: boolean) {
    return this.prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: {
        blockedAt: blocked ? new Date() : null,
        mutedAt: blocked ? new Date() : null,
        folder: blocked ? "SPAM" : "MAIN"
      }
    });
  }
}
