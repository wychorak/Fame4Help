import { z } from "zod";

export enum AccountType {
  PublicFigure = "PUBLIC_FIGURE",
  NeedCreator = "NEED_CREATOR",
  Admin = "ADMIN"
}

export enum UserStatus {
  Active = "ACTIVE",
  PendingEmail = "PENDING_EMAIL",
  Suspended = "SUSPENDED",
  ShadowBanned = "SHADOW_BANNED",
  Deleted = "DELETED"
}

export enum MainPlatform {
  Instagram = "INSTAGRAM",
  TikTok = "TIKTOK",
  YouTube = "YOUTUBE",
  Facebook = "FACEBOOK",
  Twitch = "TWITCH",
  Kick = "KICK"
}

export enum RateBand {
  Negotiable = "NEGOTIABLE",
  UpTo100 = "UP_TO_100",
  From100To500 = "FROM_100_TO_500",
  From500To2000 = "FROM_500_TO_2000",
  Over2000 = "OVER_2000"
}

export enum CampaignStatus {
  Draft = "DRAFT",
  Published = "PUBLISHED",
  Closed = "CLOSED",
  Removed = "REMOVED"
}

export enum ApplicationStatus {
  Pending = "PENDING",
  Accepted = "ACCEPTED",
  Rejected = "REJECTED",
  Withdrawn = "WITHDRAWN"
}

export enum ReportTargetType {
  Profile = "PROFILE",
  Campaign = "CAMPAIGN",
  Message = "MESSAGE",
  User = "USER"
}

export enum MessageFolder {
  Main = "MAIN",
  New = "NEW",
  Spam = "SPAM"
}

export type ReachRank = {
  key: string;
  label: string;
  minFollowers: number;
  maxFollowers: number | null;
  color: string;
  accent: string;
  prestige: "starter" | "rising" | "trusted" | "elite" | "icon";
};

export const reachRanks: ReachRank[] = [
  { key: "r0_1k", label: "0-1K", minFollowers: 0, maxFollowers: 1000, color: "#A7F3D0", accent: "#10B981", prestige: "starter" },
  { key: "r1k_2_5k", label: "1K-2.5K", minFollowers: 1000, maxFollowers: 2500, color: "#BAE6FD", accent: "#0EA5E9", prestige: "starter" },
  { key: "r2_5k_5k", label: "2.5K-5K", minFollowers: 2500, maxFollowers: 5000, color: "#C7D2FE", accent: "#6366F1", prestige: "rising" },
  { key: "r5k_10k", label: "5K-10K", minFollowers: 5000, maxFollowers: 10000, color: "#DDD6FE", accent: "#8B5CF6", prestige: "rising" },
  { key: "r10k_30k", label: "10K-30K", minFollowers: 10000, maxFollowers: 30000, color: "#FDE68A", accent: "#F59E0B", prestige: "trusted" },
  { key: "r30k_75k", label: "30K-75K", minFollowers: 30000, maxFollowers: 75000, color: "#FBCFE8", accent: "#EC4899", prestige: "trusted" },
  { key: "r75k_150k", label: "75K-150K", minFollowers: 75000, maxFollowers: 150000, color: "#FECACA", accent: "#EF4444", prestige: "elite" },
  { key: "r150k_500k", label: "150K-500K", minFollowers: 150000, maxFollowers: 500000, color: "#FED7AA", accent: "#F97316", prestige: "elite" },
  { key: "r500k_2m", label: "500K-2M", minFollowers: 500000, maxFollowers: 2000000, color: "#E9D5FF", accent: "#A855F7", prestige: "icon" },
  { key: "r2m_5m", label: "2M-5M", minFollowers: 2000000, maxFollowers: 5000000, color: "#E0E7FF", accent: "#4F46E5", prestige: "icon" },
  { key: "r5m_plus", label: "5M+", minFollowers: 5000000, maxFollowers: null, color: "#DCFCE7", accent: "#8ACE00", prestige: "icon" }
];

export const influencerCategories = [
  "Instagram",
  "News",
  "Travel",
  "Entertainment",
  "Technology",
  "Cooking",
  "Family-friendly",
  "Celebrity",
  "Music",
  "Streamers",
  "Gaming"
] as const;

export const campaignCategories = [
  "Fashion",
  "Technology",
  "Event",
  "Music",
  "Gaming",
  "Internet",
  "Photography",
  "Modeling",
  "Travel",
  "Food",
  "Beauty",
  "Startup"
] as const;

export const categoryThemes = {
  Fashion: { icon: "sparkles", color: "#EC4899" },
  Technology: { icon: "cpu", color: "#0EA5E9" },
  Event: { icon: "calendar-days", color: "#F97316" },
  Music: { icon: "music", color: "#8B5CF6" },
  Gaming: { icon: "gamepad-2", color: "#22C55E" },
  Internet: { icon: "globe-2", color: "#6366F1" },
  Photography: { icon: "camera", color: "#64748B" },
  Modeling: { icon: "badge-star", color: "#F43F5E" },
  Travel: { icon: "plane", color: "#14B8A6" },
  Food: { icon: "chef-hat", color: "#EAB308" },
  Beauty: { icon: "wand-sparkles", color: "#D946EF" },
  Startup: { icon: "rocket", color: "#8ACE00" }
} as const;

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(10).max(128),
  accountType: z.nativeEnum(AccountType)
});

export const campaignCreateSchema = z.object({
  title: z.string().min(4).max(90),
  description: z.string().min(12).max(200),
  categories: z.array(z.enum(campaignCategories)).min(1).max(3),
  requirements: z.array(z.string().min(2).max(90)).max(10).default([]),
  isBarter: z.boolean().default(false),
  isPaid: z.boolean().default(false),
  budgetMin: z.number().int().min(0).optional(),
  budgetMax: z.number().int().min(0).optional(),
  externalLinks: z.array(z.string().url()).max(5).default([])
});

export function rankForFollowers(followers: number): ReachRank {
  return reachRanks.find((rank) => {
    const upper = rank.maxFollowers ?? Number.POSITIVE_INFINITY;
    return followers >= rank.minFollowers && followers < upper;
  }) ?? reachRanks[0]!;
}
