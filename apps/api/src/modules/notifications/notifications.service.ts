import { Injectable, Logger } from "@nestjs/common";
import { FirebaseService } from "../firebase/firebase.service";
import { PrismaService } from "../prisma/prisma.service";

type NotifyInput = {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, string>;
};

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly firebase: FirebaseService
  ) {}

  async notifyUser(input: NotifyInput) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body,
        data: input.data ?? {},
        sentAt: new Date()
      }
    });

    const settings = await this.prisma.userSettings.findUnique({
      where: { userId: input.userId },
      select: { pushEnabled: true, firebasePushToken: true }
    });

    if (settings?.pushEnabled && settings.firebasePushToken) {
      try {
        await this.firebase.sendPush(settings.firebasePushToken, input.title, input.body, input.data ?? {});
      } catch (error) {
        this.logger.warn(`Could not send push notification ${notification.id}: ${readError(error)}`);
      }
    }

    return notification;
  }
}

function readError(error: unknown) {
  return error instanceof Error ? error.message : "Unknown push error";
}
