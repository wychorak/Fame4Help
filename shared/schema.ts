import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  role: text("role").notNull(), // 'influencer' | 'brand'
  bio: text("bio"),
  avatar: text("avatar"),
  categories: text("categories").array(),
  platforms: jsonb("platforms").$type<{ name: string; url: string; followers: string }[]>(),
  rateRange: text("rate_range"),
  photos: text("photos").array(),
  achievements: jsonb("achievements").$type<{ title: string; year: string }[]>(),
  contactEmail: text("contact_email"),
  socialLinks: jsonb("social_links").$type<Record<string, string>>(),
});

export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  brandId: varchar("brand_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  categories: text("categories").array(),
  requirements: text("requirements").array(),
  compensationType: text("compensation_type").notNull(), // 'barter' | 'paid'
  compensationValue: text("compensation_value"),
  compensationDescription: text("compensation_description"),
  image: text("image"),
  durationDays: integer("duration_days"),
  expiresAt: timestamp("expires_at"),
  isPremium: boolean("is_premium").default(false),
  premiumColor: text("premium_color"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const FOLLOWERS_RANGES = [
  "0-1000",
  "1000-2500",
  "2500-5000",
  "5k-10k",
  "10k-30k",
  "30k-75k",
  "75k-150k",
  "150k-500k",
  "500k-2mln",
  "2mln-5mln",
  "5mln+",
] as const;

export function getFollowersRangeIndex(range: string | null | undefined): number {
  if (!range) return -1;
  return FOLLOWERS_RANGES.indexOf(range as any);
}

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id),
  influencerId: varchar("influencer_id").notNull().references(() => users.id),
  status: text("status").notNull().default("pending"), // 'pending' | 'accepted' | 'rejected'
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  receiverId: varchar("receiver_id").notNull().references(() => users.id),
  text: text("text").notNull(),
  campaignId: varchar("campaign_id").references(() => campaigns.id),
  createdAt: timestamp("created_at").defaultNow(),
  read: boolean("read").default(false),
});

export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id),
});

export const messageRequests = pgTable("message_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  receiverId: varchar("receiver_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  campaignId: varchar("campaign_id").references(() => campaigns.id),
  status: text("status").notNull().default("pending"), // 'pending' | 'accepted' | 'declined'
  createdAt: timestamp("created_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
});

export const blocks = pgTable("blocks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  blockerId: varchar("blocker_id").notNull().references(() => users.id),
  blockedId: varchar("blocked_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(["influencer", "brand"]),
});
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
export const updateProfileSchema = createInsertSchema(users).omit({ id: true, email: true, password: true }).partial();

export const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true, createdAt: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true, createdAt: true, status: true });
export const insertMessageSchema = z.object({
  receiverId: z.string(),
  text: z.string().min(1),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Campaign = typeof campaigns.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Favorite = typeof favorites.$inferSelect;
export type MessageRequest = typeof messageRequests.$inferSelect;