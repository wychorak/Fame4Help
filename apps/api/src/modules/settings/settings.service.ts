import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateSettingsDto } from "./dto";

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  get(userId: string) {
    return this.prisma.userSettings.upsert({
      where: { userId },
      create: { userId },
      update: {}
    });
  }

  update(userId: string, dto: UpdateSettingsDto) {
    const data: Prisma.UserSettingsUpdateInput = {};
    if (dto.pushEnabled !== undefined) data.pushEnabled = dto.pushEnabled;
    if (dto.emailEnabled !== undefined) data.emailEnabled = dto.emailEnabled;
    if (dto.marketingEnabled !== undefined) data.marketingEnabled = dto.marketingEnabled;
    if (dto.quietHoursStart !== undefined) data.quietHoursStart = dto.quietHoursStart || null;
    if (dto.quietHoursEnd !== undefined) data.quietHoursEnd = dto.quietHoursEnd || null;
    if (dto.firebasePushToken !== undefined) data.firebasePushToken = dto.firebasePushToken || null;

    return this.prisma.userSettings.upsert({
      where: { userId },
      create: {
        userId,
        pushEnabled: dto.pushEnabled ?? true,
        emailEnabled: dto.emailEnabled ?? true,
        marketingEnabled: dto.marketingEnabled ?? false,
        quietHoursStart: dto.quietHoursStart || null,
        quietHoursEnd: dto.quietHoursEnd || null,
        firebasePushToken: dto.firebasePushToken || null
      },
      update: data
    });
  }
}
