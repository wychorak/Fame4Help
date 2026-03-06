import { eq, and, desc, or, ne } from "drizzle-orm";
import { db } from "./db";
import {
  users, campaigns, applications, messages, favorites,
  type User, type Campaign, type Application, type Message, type Favorite,
  type InsertUser,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  searchUsers(query: string, role?: string): Promise<User[]>;

  // Campaigns
  getCampaign(id: string): Promise<Campaign | undefined>;
  getCampaigns(filters?: { category?: string; compensationType?: string }): Promise<(Campaign & { brand: User })[]>;
  getCampaignsByBrand(brandId: string): Promise<Campaign[]>;
  createCampaign(data: Omit<Campaign, "id" | "createdAt">): Promise<Campaign>;

  // Applications
  getApplicationsByCampaign(campaignId: string): Promise<(Application & { influencer: User })[]>;
  getApplicationsByInfluencer(influencerId: string): Promise<(Application & { campaign: Campaign })[]>;
  createApplication(data: { campaignId: string; influencerId: string }): Promise<Application>;
  updateApplicationStatus(id: string, status: string): Promise<Application | undefined>;

  // Messages
  getConversations(userId: string): Promise<{ user: User; lastMessage: Message; unreadCount: number }[]>;
  getMessages(userId1: string, userId2: string): Promise<Message[]>;
  createMessage(data: { senderId: string; receiverId: string; text: string }): Promise<Message>;
  markMessagesRead(senderId: string, receiverId: string): Promise<void>;

  // Favorites
  toggleFavorite(userId: string, campaignId: string): Promise<boolean>;
  getFavorites(userId: string): Promise<string[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async searchUsers(query: string, role?: string): Promise<User[]> {
    let results = await db.select().from(users);
    if (role) {
      results = results.filter(u => u.role === role);
    }
    if (query) {
      const lowerQuery = query.toLowerCase();
      results = results.filter(u =>
        u.name.toLowerCase().includes(lowerQuery) ||
        u.username.toLowerCase().includes(lowerQuery) ||
        (u.categories && u.categories.some(c => c.toLowerCase().includes(lowerQuery)))
      );
    }
    return results;
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign;
  }

  async getCampaigns(filters?: { category?: string; compensationType?: string }): Promise<(Campaign & { brand: User })[]> {
    const allCampaigns = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
    const result: (Campaign & { brand: User })[] = [];

    for (const campaign of allCampaigns) {
      if (filters?.category && campaign.categories && !campaign.categories.includes(filters.category)) continue;
      if (filters?.compensationType && campaign.compensationType !== filters.compensationType) continue;

      const [brand] = await db.select().from(users).where(eq(users.id, campaign.brandId));
      if (brand) {
        result.push({ ...campaign, brand });
      }
    }
    return result;
  }

  async getCampaignsByBrand(brandId: string): Promise<Campaign[]> {
    return db.select().from(campaigns).where(eq(campaigns.brandId, brandId)).orderBy(desc(campaigns.createdAt));
  }

  async createCampaign(data: Omit<Campaign, "id" | "createdAt">): Promise<Campaign> {
    const [campaign] = await db.insert(campaigns).values(data).returning();
    return campaign;
  }

  async getApplicationsByCampaign(campaignId: string): Promise<(Application & { influencer: User })[]> {
    const apps = await db.select().from(applications).where(eq(applications.campaignId, campaignId));
    const result: (Application & { influencer: User })[] = [];
    for (const app of apps) {
      const [influencer] = await db.select().from(users).where(eq(users.id, app.influencerId));
      if (influencer) result.push({ ...app, influencer });
    }
    return result;
  }

  async getApplicationsByInfluencer(influencerId: string): Promise<(Application & { campaign: Campaign })[]> {
    const apps = await db.select().from(applications).where(eq(applications.influencerId, influencerId));
    const result: (Application & { campaign: Campaign })[] = [];
    for (const app of apps) {
      const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, app.campaignId));
      if (campaign) result.push({ ...app, campaign });
    }
    return result;
  }

  async createApplication(data: { campaignId: string; influencerId: string }): Promise<Application> {
    const [app] = await db.insert(applications).values({ ...data, status: "pending" }).returning();
    return app;
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    const [app] = await db.update(applications).set({ status }).where(eq(applications.id, id)).returning();
    return app;
  }

  async getConversations(userId: string): Promise<{ user: User; lastMessage: Message; unreadCount: number }[]> {
    const allMessages = await db.select().from(messages)
      .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)))
      .orderBy(desc(messages.createdAt));

    const conversationMap = new Map<string, { lastMessage: Message; unreadCount: number }>();

    for (const msg of allMessages) {
      const otherId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      if (!conversationMap.has(otherId)) {
        const unreadCount = allMessages.filter(m => m.senderId === otherId && !m.read).length;
        conversationMap.set(otherId, { lastMessage: msg, unreadCount });
      }
    }

    const result: { user: User; lastMessage: Message; unreadCount: number }[] = [];
    for (const [otherId, data] of conversationMap) {
      const [user] = await db.select().from(users).where(eq(users.id, otherId));
      if (user) result.push({ user, ...data });
    }
    return result;
  }

  async getMessages(userId1: string, userId2: string): Promise<Message[]> {
    return db.select().from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(messages.createdAt);
  }

  async createMessage(data: { senderId: string; receiverId: string; text: string }): Promise<Message> {
    const [msg] = await db.insert(messages).values(data).returning();
    return msg;
  }

  async markMessagesRead(senderId: string, receiverId: string): Promise<void> {
    await db.update(messages).set({ read: true })
      .where(and(eq(messages.senderId, senderId), eq(messages.receiverId, receiverId)));
  }

  async toggleFavorite(userId: string, campaignId: string): Promise<boolean> {
    const [existing] = await db.select().from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.campaignId, campaignId)));
    if (existing) {
      await db.delete(favorites).where(eq(favorites.id, existing.id));
      return false;
    } else {
      await db.insert(favorites).values({ userId, campaignId });
      return true;
    }
  }

  async getFavorites(userId: string): Promise<string[]> {
    const favs = await db.select().from(favorites).where(eq(favorites.userId, userId));
    return favs.map(f => f.campaignId);
  }
}

export const storage = new DatabaseStorage();