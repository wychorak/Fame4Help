import {
  AccountType,
  CampaignStatus,
  MainPlatform,
  PrismaClient,
  RateBand,
  UserStatus
} from "@prisma/client";
import argon2 from "argon2";
import { createHash } from "node:crypto";

const prisma = new PrismaClient();
const demoPassword = "Fame4HelpDemo123!";

async function main() {
  const passwordHash = await argon2.hash(`${demoPassword}${process.env.PASSWORD_PEPPER ?? "dev-pepper"}`);

  const brand = await prisma.user.upsert({
    where: { email: "brand@fame4help.com" },
    update: {
      passwordHash,
      accountType: AccountType.NEED_CREATOR,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date()
    },
    create: {
      email: "brand@fame4help.com",
      passwordHash,
      accountType: AccountType.NEED_CREATOR,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      settings: { create: {} },
      profile: {
        create: {
          username: "famebrand",
          bio: "Startup team launching premium products with creator-first campaigns.",
          profileTheme: "tech",
          categories: ["Technology", "Startup"]
        }
      }
    },
    include: { profile: true }
  });

  const creator = await prisma.user.upsert({
    where: { email: "creator@fame4help.com" },
    update: {
      passwordHash,
      accountType: AccountType.PUBLIC_FIGURE,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date()
    },
    create: {
      email: "creator@fame4help.com",
      passwordHash,
      accountType: AccountType.PUBLIC_FIGURE,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      settings: { create: {} },
      profile: {
        create: {
          firstName: "Lena",
          lastName: "Nowak",
          username: "lena.creator",
          mainPlatform: MainPlatform.INSTAGRAM,
          bio: "Lifestyle and tech creator focused on clean, high-trust launches.",
          rateBand: RateBand.FROM_500_TO_2000,
          followerCount: 68000,
          reachRankKey: "r30k_75k",
          profileTheme: "instagram",
          categories: ["Instagram", "Technology", "Travel"],
          socialLinks: {
            create: [{ platform: "instagram", url: "https://instagram.com/fame4help" }]
          },
          achievements: {
            create: [{ title: "120% launch uplift", description: "Helped a boutique app launch reach its first 10K users." }]
          }
        }
      }
    }
  });

  const campaigns = [
    {
      title: "Launch a clean tech gadget",
      description: "Looking for creators to promote a minimal desk accessory for founders.",
      categories: ["Technology", "Startup"],
      requirements: ["1 reel", "3 story frames", "Usage rights for 30 days"],
      isPaid: true,
      isBarter: false,
      budgetMin: 500,
      budgetMax: 2000,
      requiredFollowerMin: 10000,
      requiredRankKey: "r10k_30k",
      requiredPlatforms: [MainPlatform.INSTAGRAM, MainPlatform.TIKTOK]
    },
    {
      title: "Luxury skincare creator drop",
      description: "Premium UGC and short reels for a European beauty launch.",
      categories: ["Beauty", "Fashion"],
      requirements: ["UGC video", "Before/after story set"],
      isPaid: true,
      isBarter: true,
      budgetMin: 300,
      budgetMax: 1200,
      requiredFollowerMin: 25000,
      requiredRankKey: "r10k_30k",
      requiredPlatforms: [MainPlatform.INSTAGRAM]
    },
    {
      title: "Indie music video reveal",
      description: "Creators with music, lifestyle or entertainment audience wanted.",
      categories: ["Music", "Entertainment"],
      requirements: ["TikTok teaser", "Link in bio for 48h"],
      isPaid: false,
      isBarter: true,
      budgetMin: null,
      budgetMax: null,
      requiredFollowerMin: 5000,
      requiredRankKey: "r5k_10k",
      requiredPlatforms: [MainPlatform.TIKTOK, MainPlatform.YOUTUBE]
    }
  ];

  for (const campaign of campaigns) {
    const id = stableCampaignId(campaign.title);
    await prisma.campaign.upsert({
      where: { id },
      update: {},
      create: {
        id,
        ownerId: brand.id,
        ownerProfileId: brand.profile?.id ?? null,
        title: campaign.title,
        description: campaign.description,
        categories: campaign.categories,
        requirements: campaign.requirements,
        isPaid: campaign.isPaid,
        isBarter: campaign.isBarter,
        budgetMin: campaign.budgetMin,
        budgetMax: campaign.budgetMax,
        requiredFollowerMin: campaign.requiredFollowerMin,
        requiredRankKey: campaign.requiredRankKey,
        requiredPlatforms: campaign.requiredPlatforms,
        status: CampaignStatus.PUBLISHED,
        publishedAt: new Date()
      }
    });
  }

  await prisma.application.upsert({
    where: {
      campaignId_applicantId: {
        campaignId: stableCampaignId("Launch a clean tech gadget"),
        applicantId: creator.id
      }
    },
    update: {},
    create: {
      campaignId: stableCampaignId("Launch a clean tech gadget"),
      applicantId: creator.id,
      pitch: "I can make this feel premium, useful, and native to my founder audience.",
      proposedRate: 1400,
      deliverables: ["1 reel", "3 story frames", "48h link sticker"]
    }
  });

  console.log("Seed complete.");
  console.log("Brand login: brand@fame4help.com / Fame4HelpDemo123!");
  console.log("Creator login: creator@fame4help.com / Fame4HelpDemo123!");
}

function stableCampaignId(title) {
  const hash = createHash("sha1").update(title).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
