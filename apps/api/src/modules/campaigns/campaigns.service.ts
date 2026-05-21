import { BadRequestException, Injectable } from "@nestjs/common";
import { ApplicationStatus, CampaignStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { ApplicationQueryDto, ApplyCampaignDto, CampaignQueryDto, CreateCampaignDto, UpdateApplicationStatusDto } from "./dto";

@Injectable()
export class CampaignsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: CampaignQueryDto) {
    return this.prisma.campaign.findMany({
      where: {
        status: CampaignStatus.PUBLISHED,
        ...(query.category ? { categories: { has: query.category } } : {}),
        ...(query.q
          ? {
              OR: [
                { title: { contains: query.q, mode: "insensitive" } },
                { description: { contains: query.q, mode: "insensitive" } }
              ]
            }
          : {})
      },
      include: {
        owner: { select: { id: true, accountType: true } },
        ownerProfile: { select: { username: true, avatarUploadId: true } },
        _count: { select: { applications: true, savedBy: true } }
      },
      orderBy: query.sort === "budget" ? { budgetMax: "desc" } : { publishedAt: "desc" },
      take: 40
    });
  }

  async create(ownerId: string, dto: CreateCampaignDto) {
    if (dto.categories.length > 3) throw new BadRequestException("Select up to 3 categories.");
    if (!dto.isBarter && !dto.isPaid) throw new BadRequestException("Choose barter or paid collaboration.");

    const profile = await this.prisma.profile.findUnique({ where: { userId: ownerId } });
    return this.prisma.campaign.create({
      data: {
        ownerId,
        ownerProfileId: profile?.id ?? null,
        title: dto.title,
        description: dto.description,
        categories: dto.categories,
        requirements: dto.requirements ?? [],
        isBarter: dto.isBarter ?? false,
        isPaid: dto.isPaid ?? false,
        budgetMin: dto.budgetMin ?? null,
        budgetMax: dto.budgetMax ?? null,
        requiredFollowerMin: dto.requiredFollowerMin ?? null,
        requiredRankKey: dto.requiredRankKey ?? null,
        requiredPlatforms: dto.requiredPlatforms ?? [],
        externalLinks: dto.externalLinks ?? [],
        status: CampaignStatus.PUBLISHED,
        publishedAt: new Date()
      }
    });
  }

  async getById(id: string) {
    const campaign = await this.prisma.campaign.update({
      where: { id },
      data: { viewCount: { increment: 1 }, lastViewedAt: new Date() },
      include: {
        ownerProfile: true,
        owner: { select: { id: true, accountType: true } },
        _count: { select: { applications: true, savedBy: true, conversations: true } }
      }
    });
    return {
      ...campaign,
      stats: {
        views: campaign.viewCount + 1,
        applications: campaign._count.applications,
        saves: campaign._count.savedBy,
        conversations: campaign._count.conversations,
        applyRate: campaign.viewCount + 1 > 0 ? campaign._count.applications / (campaign.viewCount + 1) : 0
      }
    };
  }

  apply(campaignId: string, applicantId: string, dto: ApplyCampaignDto) {
    return this.prisma.application.create({
      data: {
        campaignId,
        applicantId,
        pitch: dto.pitch ?? null,
        proposedRate: dto.proposedRate ?? null,
        deliverables: dto.deliverables ?? []
      }
    });
  }

  save(campaignId: string, userId: string) {
    return this.prisma.savedCampaign.upsert({
      where: { campaignId_userId: { campaignId, userId } },
      create: { campaignId, userId },
      update: {}
    });
  }

  async stats(campaignId: string) {
    const [campaign, applicationCounts] = await Promise.all([
      this.prisma.campaign.findUnique({
        where: { id: campaignId },
        include: { _count: { select: { applications: true, savedBy: true, conversations: true } } }
      }),
      this.prisma.application.groupBy({
        by: ["status"],
        where: { campaignId },
        _count: { status: true }
      })
    ]);
    if (!campaign) return null;
    return {
      views: campaign.viewCount,
      saves: campaign._count.savedBy,
      applications: campaign._count.applications,
      conversations: campaign._count.conversations,
      applyRate: campaign.viewCount > 0 ? campaign._count.applications / campaign.viewCount : 0,
      byStatus: applicationCounts.reduce<Record<string, number>>((acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      }, {})
    };
  }

  applications(campaignId: string, query: ApplicationQueryDto) {
    const where: Prisma.ApplicationWhereInput = {
      campaignId,
      ...(query.status ? { status: query.status } : {}),
      applicant: {
        profile: {
          ...(query.category ? { categories: { has: query.category } } : {}),
          ...(query.rank ? { reachRankKey: query.rank } : {}),
          ...(query.platform ? { mainPlatform: query.platform } : {})
        }
      }
    };

    return this.prisma.application.findMany({
      where,
      include: { applicant: { include: { profile: true } } },
      orderBy:
        query.sort === "reach"
          ? { applicant: { profile: { followerCount: "desc" } } }
          : query.sort === "rate"
            ? { proposedRate: "asc" }
            : { createdAt: "desc" }
    });
  }

  async updateApplicationStatus(ownerId: string, applicationId: string, dto: UpdateApplicationStatusDto) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { campaign: true }
    });
    if (!application || application.campaign.ownerId !== ownerId) {
      throw new BadRequestException("Application not found for this campaign owner.");
    }

    const updated = await this.prisma.application.update({
      where: { id: applicationId },
      data: {
        status: dto.status,
        ownerNotes: dto.ownerNotes ?? null
      },
      include: { campaign: true, applicant: true }
    });

    let conversation = null;
    if (dto.status === ApplicationStatus.ACCEPTED) {
      conversation = await this.prisma.conversation.create({
        data: {
          campaignId: updated.campaignId,
          participants: {
            create: [
              { userId: ownerId, folder: "MAIN" },
              { userId: updated.applicantId, folder: "MAIN" }
            ]
          }
        }
      });
    }

    return { application: updated, conversation };
  }
}
