import { BadRequestException, Injectable } from "@nestjs/common";
import { ModerationAction, ReportTargetType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { ModerateUserDto, ReviewReportDto } from "./dto";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  reports() {
    return this.prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        reporter: { select: { id: true, email: true } },
        campaign: { select: { id: true, title: true, status: true } },
        message: { select: { id: true, body: true, deletedAt: true } }
      }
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

  async reviewReport(actorId: string, reportId: string, dto: ReviewReportDto) {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) {
      throw new BadRequestException("Report not found.");
    }

    const reviewedAt = new Date();
    const result = await this.prisma.$transaction(async (tx) => {
      const updatedReport = await tx.report.update({
        where: { id: reportId },
        data: {
          status: dto.status,
          adminNotes: dto.adminNotes ?? null
        }
      });

      if (dto.action === ModerationAction.REMOVE_CONTENT) {
        if (report.targetType === ReportTargetType.CAMPAIGN) {
          await tx.campaign.updateMany({
            where: { id: report.targetId },
            data: { status: "REMOVED", deletedAt: reviewedAt }
          });
        }
        if (report.targetType === ReportTargetType.MESSAGE) {
          await tx.message.updateMany({
            where: { id: report.targetId },
            data: { deletedAt: reviewedAt }
          });
        }
      }

      const flag = await tx.moderationFlag.create({
        data: {
          userId: report.reporterId,
          targetType: report.targetType,
          targetId: report.targetId,
          reason: report.reason,
          action: dto.action
        }
      });

      await tx.adminLog.create({
        data: {
          actorId,
          action: "REPORT_REVIEWED",
          targetType: "REPORT",
          targetId: reportId,
          metadata: { status: dto.status, moderationAction: dto.action, adminNotes: dto.adminNotes }
        }
      });

      return { report: updatedReport, flag };
    });

    return result;
  }
}
