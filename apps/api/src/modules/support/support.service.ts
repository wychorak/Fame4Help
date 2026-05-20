import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSupportTicketDto } from "./dto";

@Injectable()
export class SupportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  async create(userId: string | undefined, dto: CreateSupportTicketDto) {
    const ticket = await this.prisma.supportTicket.create({
      data: {
        userId: userId ?? null,
        category: dto.category,
        email: dto.email,
        subject: dto.subject,
        message: dto.message
      }
    });

    return {
      ...ticket,
      routedTo: this.config.get<string>("SUPPORT_EMAIL") ?? "fame4helpsupport@gmail.com"
    };
  }
}
