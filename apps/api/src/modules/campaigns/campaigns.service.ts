import { BadRequestException, Injectable } from "@nestjs/common";
import { CampaignStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { ApplyCampaignDto, CampaignQueryDto, CreateCampaignDto } from "./dto";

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
        externalLinks: dto.externalLinks ?? [],
        status: CampaignStatus.PUBLISHED,
        publishedAt: new Date()
      }
    });
  }

  getById(id: string) {
    return this.prisma.campaign.findUnique({
      where: { id },
      include: {
        ownerProfile: true,
        applications: { include: { applicant: { include: { profile: true } } } }
      }
    });
  }

  apply(campaignId: string, applicantId: string, dto: ApplyCampaignDto) {
    return this.prisma.application.create({
      data: {
        campaignId,
        applicantId,
        pitch: dto.pitch ?? null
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

  applications(campaignId: string) {
    return this.prisma.application.findMany({
      where: { campaignId },
      include: { applicant: { include: { profile: true } } },
      orderBy: { createdAt: "desc" }
    });
  }
}
