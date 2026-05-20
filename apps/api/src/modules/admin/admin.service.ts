import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ModerateUserDto } from "./dto";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  reports() {
    return this.prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { reporter: { select: { id: true, email: true } } }
    });
  }

  async moderateUser(actorId: string, userId: string, dto: ModerateUserDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { status: dto.status }
    });
    await this.prisma.adminLog.create({
      data: {
        actorId,
        action: "USER_STATUS_CHANGED",
        targetType: "USER",
        targetId: userId,
        metadata: { status: dto.status, note: dto.note }
      }
    });
    return user;
  }
}
