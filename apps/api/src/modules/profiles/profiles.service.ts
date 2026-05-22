import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ContentModerationService } from "../moderation/content-moderation.service";
import { PrismaService } from "../prisma/prisma.service";
import { AddAchievementDto, AddSocialLinkDto, UpdateProfileDto } from "./dto";

function rankKeyForFollowers(followers: number) {
  if (followers >= 5_000_000) return "r5m_plus";
  if (followers >= 2_000_000) return "r2m_5m";
  if (followers >= 500_000) return "r500k_2m";
  if (followers >= 150_000) return "r150k_500k";
  if (followers >= 75_000) return "r75k_150k";
  if (followers >= 30_000) return "r30k_75k";
  if (followers >= 10_000) return "r10k_30k";
  if (followers >= 5_000) return "r5k_10k";
  if (followers >= 2_500) return "r2_5k_5k";
  if (followers >= 1_000) return "r1k_2_5k";
  return "r0_1k";
}

@Injectable()
export class ProfilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moderation: ContentModerationService
  ) {}

  getByUsername(username: string) {
    return this.prisma.profile.findUnique({
      where: { username },
      include: { socialLinks: true, achievements: true, user: { select: { accountType: true, status: true } } }
    });
  }

  async getMine(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      include: { socialLinks: true, achievements: true }
    });
    if (!profile) throw new NotFoundException("Profile not found.");
    return profile;
  }

  async updateMine(userId: string, dto: UpdateProfileDto) {
    if (dto.categories && dto.categories.length > 3) {
      throw new BadRequestException("Select up to 3 categories.");
    }
    this.moderation.scanOrThrow("profile", [dto.firstName, dto.lastName, dto.username, dto.bio]);
    return this.prisma.profile.update({
      where: { userId },
      data: {
        ...dto,
        ...(dto.followerCount === undefined ? {} : { reachRankKey: rankKeyForFollowers(dto.followerCount) })
      }
    });
  }

  async addSocialLink(userId: string, dto: AddSocialLinkDto) {
    const profile = await this.getMine(userId);
    return this.prisma.socialLink.create({
      data: {
        profileId: profile.id,
        platform: dto.platform,
        url: dto.url
      }
    });
  }

  async addAchievement(userId: string, dto: AddAchievementDto) {
    this.moderation.scanOrThrow("achievement", [dto.title, dto.description]);
    const profile = await this.getMine(userId);
    return this.prisma.achievement.create({
      data: {
        profileId: profile.id,
        title: dto.title,
        description: dto.description ?? null,
        imageUrl: dto.imageUrl ?? null
      }
    });
  }
}
