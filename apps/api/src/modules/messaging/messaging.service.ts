import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateConversationDto, SendMessageDto } from "./dto";

@Injectable()
export class MessagingService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      include: {
        participants: true,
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

  async send(conversationId: string, senderId: string, dto: SendMessageDto) {
    if (!dto.body && !dto.imageUrl) throw new BadRequestException("Message requires text or image.");
    return this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        body: dto.body ?? null,
        imageUrl: dto.imageUrl ?? null
      }
    });
  }

  markRead(conversationId: string, userId: string) {
    return this.prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date(), folder: "MAIN" }
    });
  }
}
