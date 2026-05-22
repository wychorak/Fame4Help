import { Injectable } from "@nestjs/common";
import { ReportTargetType } from "@prisma/client";
import { ContentModerationService } from "../moderation/content-moderation.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateReportDto } from "./dto";

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moderation: ContentModerationService
  ) {}

  create(reporterId: string, dto: CreateReportDto) {
    this.moderation.scanOrThrow("report", [dto.reason, dto.details]);
    return this.prisma.report.create({
      data: {
        reporterId,
        targetType: dto.targetType,
        targetId: dto.targetId,
        campaignId: dto.targetType === ReportTargetType.CAMPAIGN ? dto.targetId : null,
        messageId: dto.targetType === ReportTargetType.MESSAGE ? dto.targetId : null,
        reason: dto.reason,
        details: dto.details ?? null
      }
    });
  }
}
