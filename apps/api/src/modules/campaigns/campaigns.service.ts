import { BadRequestException, Injectable } from "@nestjs/common";
import { AccountType, ApplicationStatus, Campaign, CampaignStatus, MainPlatform, Prisma, Profile } from "@prisma/client";
import { ContentModerationService } from "../moderation/content-moderation.service";
import { NotificationsService } from "../notifications/notifications.service";
import { PrismaService } from "../prisma/prisma.service";
import { ApplicationQueryDto, ApplyCampaignDto, CampaignQueryDto, CreateCampaignDto, UpdateApplicationStatusDto } from "./dto";

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moderation: ContentModerationService,
    private readonly notifications: NotificationsService
  ) {}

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
      orderBy:
        query.sort === "budget"
          ? { budgetMax: "desc" }
          : query.sort === "popular"
            ? { viewCount: "desc" }
            : { publishedAt: "desc" },
      take: 40
    });
  }

  async create(ownerId: string, dto: CreateCampaignDto) {
    if (dto.categories.length > 3) throw new BadRequestException("Select up to 3 categories.");
    if (!dto.isBarter && !dto.isPaid) throw new BadRequestException("Choose barter or paid collaboration.");
    this.moderation.scanOrThrow("campaign", [dto.title, dto.description, ...(dto.requirements ?? [])]);

    const owner = await this.prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.accountType === AccountType.PUBLIC_FIGURE) {
      throw new BadRequestException("Only campaign owners can publish offers.");
    }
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

  async apply(campaignId: string, applicantId: string, dto: ApplyCampaignDto) {
    this.moderation.scanOrThrow("application", [dto.pitch, ...(dto.deliverables ?? [])]);
    const [campaign, applicant] = await Promise.all([
      this.prisma.campaign.findUnique({ where: { id: campaignId } }),
      this.prisma.user.findUnique({ where: { id: applicantId }, include: { profile: true } })
    ]);
    if (!campaign || campaign.status !== CampaignStatus.PUBLISHED) throw new BadRequestException("Campaign is not open.");
    if (campaign.ownerId === applicantId) throw new BadRequestException("You cannot apply to your own campaign.");
    if (!applicant || applicant.accountType !== AccountType.PUBLIC_FIGURE) throw new BadRequestException("Only public figures can apply.");

    try {
      const application = await this.prisma.application.create({
        data: {
          campaignId,
          applicantId,
          pitch: dto.pitch ?? null,
          proposedRate: dto.proposedRate ?? null,
          deliverables: dto.deliverables ?? []
        },
        include: { campaign: { select: { title: true, ownerId: true } } }
      });
      await this.notifications.notifyUser({
        userId: application.campaign.ownerId,
        type: "campaign.application.created",
        title: "New campaign applicant",
        body: `Someone applied to ${application.campaign.title}.`,
        data: { campaignId, applicationId: application.id }
      });
      return application;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new BadRequestException("You have already applied to this campaign.");
      }
      throw error;
    }
  }

  save(campaignId: string, userId: string) {
    return this.prisma.savedCampaign.upsert({
      where: { campaignId_userId: { campaignId, userId } },
      create: { campaignId, userId },
      update: {}
    });
  }

  async stats(ownerId: string, campaignId: string) {
    await this.assertCampaignOwner(ownerId, campaignId);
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

  async applications(ownerId: string, campaignId: string, query: ApplicationQueryDto) {
    const campaign = await this.assertCampaignOwner(ownerId, campaignId);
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

    const applications = await this.prisma.application.findMany({
      where,
      include: { applicant: { include: { profile: true } } },
      orderBy:
        query.sort === "reach"
          ? { applicant: { profile: { followerCount: "desc" } } }
          : query.sort === "rate"
            ? { proposedRate: "asc" }
            : { createdAt: "desc" }
    });
    return applications.map((application) => ({
      ...application,
      match: application.applicant.profile ? requirementMatch(campaign, application.applicant.profile) : null
    }));
  }

  async updateApplicationStatus(ownerId: string, applicationId: string, dto: UpdateApplicationStatusDto) {
    this.moderation.scanOrThrow("application_status", [dto.ownerNotes]);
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
      await this.notifications.notifyUser({
        userId: updated.applicantId,
        type: "campaign.application.accepted",
        title: "Application accepted",
        body: `Your application for ${updated.campaign.title} was accepted.`,
        data: { campaignId: updated.campaignId, applicationId: updated.id, conversationId: conversation.id }
      });
    }

    if (dto.status === ApplicationStatus.REJECTED) {
      await this.notifications.notifyUser({
        userId: updated.applicantId,
        type: "campaign.application.rejected",
        title: "Application update",
        body: `Your application for ${updated.campaign.title} was not selected this time.`,
        data: { campaignId: updated.campaignId, applicationId: updated.id }
      });
    }

    return { application: updated, conversation };
  }

  private async assertCampaignOwner(ownerId: string, campaignId: string) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.ownerId !== ownerId) {
      throw new BadRequestException("Campaign not found for this owner.");
    }
    return campaign;
  }
}

function requirementMatch(campaign: Campaign, profile: Profile) {
  const followerOk = !campaign.requiredFollowerMin || profile.followerCount >= campaign.requiredFollowerMin;
  const rankOk = !campaign.requiredRankKey || profile.reachRankKey === campaign.requiredRankKey || profile.followerCount >= (campaign.requiredFollowerMin ?? 0);
  const platformOk = !campaign.requiredPlatforms.length || (profile.mainPlatform !== null && campaign.requiredPlatforms.includes(profile.mainPlatform as MainPlatform));
  const categoryOk = !campaign.categories.length || campaign.categories.some((category) => profile.categories.includes(category));
  const score = [followerOk, rankOk, platformOk, categoryOk].filter(Boolean).length;

  return {
    followerOk,
    rankOk,
    platformOk,
    categoryOk,
    score,
    total: 4,
    percentage: Math.round((score / 4) * 100)
  };
}
