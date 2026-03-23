import { supabase, supabaseAdmin } from "./supabase";

export interface IStorage {
  getUser(id: string): Promise<any | undefined>;
  getUserByEmail(email: string): Promise<any | undefined>;
  getUserByUsername(username: string): Promise<any | undefined>;
  createUser(user: any): Promise<any>;
  updateUser(id: string, data: any): Promise<any | undefined>;
  searchUsers(query: string, role?: string): Promise<any[]>;
  getCampaign(id: string): Promise<any | undefined>;
  getCampaigns(filters?: { category?: string; compensationType?: string }): Promise<any[]>;
  getCampaignsByBrand(brandId: string): Promise<any[]>;
  createCampaign(data: any): Promise<any>;
  getApplicationsByCampaign(campaignId: string): Promise<any[]>;
  getApplicationsByInfluencer(influencerId: string): Promise<any[]>;
  createApplication(data: { campaignId: string; influencerId: string }): Promise<any>;
  updateApplicationStatus(id: string, status: string): Promise<any | undefined>;
  getConversations(userId: string): Promise<any[]>;
  getMessages(userId1: string, userId2: string): Promise<any[]>;
  createMessage(data: { senderId: string; receiverId: string; text: string; campaignId?: string }): Promise<any>;
  markMessagesRead(senderId: string, receiverId: string): Promise<void>;
  getAcceptedApplicationBetween(userId1: string, userId2: string): Promise<any | null>;
  toggleFavorite(userId: string, campaignId: string): Promise<boolean>;
  getFavorites(userId: string): Promise<string[]>;
  getFavoriteCounts(): Promise<Record<string, number>>;
  getFavoritedCampaigns(userId: string): Promise<any[]>;
  getApplicationCounts(): Promise<Record<string, number>>;
  deleteExpiredCampaigns(): Promise<number>;
  cleanupDuplicateFavorites(): Promise<void>;
  blockUser(blockerId: string, blockedId: string): Promise<void>;
  isBlocked(userId1: string, userId2: string): Promise<boolean>;
  getBlockedUsers(userId: string): Promise<string[]>;
}

export class SupabaseStorage implements IStorage {
  async getUser(id: string) {
    const { data } = await supabase.from("users").select("*").eq("id", id).single();
    return data || undefined;
  }

  async getUserByEmail(email: string) {
    const { data } = await supabase.from("users").select("*").eq("email", email).single();
    return data || undefined;
  }

  async getUserByUsername(username: string) {
    const { data } = await supabase.from("users").select("*").eq("username", username).single();
    return data || undefined;
  }

  async createUser(user: any) {
    const { data, error } = await supabaseAdmin.from("users").insert(user).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateUser(id: string, updates: any) {
    const { data, error } = await supabaseAdmin.from("users").update(updates).eq("id", id).select().single();
    if (error) throw new Error(error.message);
    return data || undefined;
  }

  async searchUsers(query: string, role?: string) {
    let q = supabase.from("users").select("*");
    if (role) q = q.eq("role", role);
    if (query) q = q.or(`name.ilike.%${query}%,username.ilike.%${query}%`);
    const { data } = await q.limit(30);
    return data || [];
  }

  async getCampaign(id: string) {
    const { data } = await supabase.from("campaigns").select("*").eq("id", id).single();
    return data || undefined;
  }

  async getCampaigns(filters?: { category?: string; compensationType?: string }) {
    const now = new Date().toISOString();
    let q = supabase.from("campaigns").select("*").order("created_at", { ascending: false })
      .or(`expires_at.is.null,expires_at.gt.${now}`);
    if (filters?.compensationType) q = q.eq("compensation_type", filters.compensationType);
    const { data: campaigns } = await q;
    if (!campaigns) return [];

    const result = [];
    for (const campaign of campaigns) {
      if (filters?.category && campaign.categories && !campaign.categories.includes(filters.category)) continue;
      const { data: brand } = await supabase.from("users").select("*").eq("id", campaign.brand_id).single();
      if (brand) result.push({ ...campaign, brand });
    }
    return result;
  }

  async getCampaignsByBrand(brandId: string) {
    const { data } = await supabase.from("campaigns").select("*").eq("brand_id", brandId).order("created_at", { ascending: false });
    return data || [];
  }

  async createCampaign(campaignData: any) {
    const { data, error } = await supabaseAdmin.from("campaigns").insert(campaignData).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateCampaign(id: string, updates: any) {
    const { data, error } = await supabaseAdmin.from("campaigns").update(updates).eq("id", id).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async getApplicationsByCampaign(campaignId: string) {
    const { data: apps } = await supabase.from("applications").select("*").eq("campaign_id", campaignId);
    if (!apps) return [];
    const result = [];
    for (const app of apps) {
      const { data: influencer } = await supabase.from("users").select("*").eq("id", app.influencer_id).single();
      if (influencer) result.push({ ...app, influencer });
    }
    return result;
  }

  async getApplicationsByInfluencer(influencerId: string) {
    const { data: apps } = await supabase.from("applications").select("*").eq("influencer_id", influencerId).order("created_at", { ascending: false });
    if (!apps) return [];
    const result = [];
    for (const app of apps) {
      const { data: campaign } = await supabase.from("campaigns").select("*").eq("id", app.campaign_id).single();
      if (campaign) {
        const { data: brand } = await supabase.from("users").select("id,name,avatar").eq("id", campaign.brand_id).single();
        result.push({ ...app, campaign: { ...campaign, brand } });
      }
    }
    return result;
  }

  async createApplication(data: { campaignId: string; influencerId: string }) {
    const { data: app, error } = await supabaseAdmin.from("applications").insert({
      campaign_id: data.campaignId,
      influencer_id: data.influencerId,
      status: "pending",
    }).select().single();
    if (error) throw new Error(error.message);
    return app;
  }

  async getApplication(id: string) {
    const { data } = await supabase.from("applications").select("*").eq("id", id).single();
    return data || undefined;
  }

  async updateApplicationStatus(id: string, status: string) {
    const { data, error } = await supabaseAdmin.from("applications").update({ status }).eq("id", id).select().single();
    if (error) throw new Error(error.message);
    return data || undefined;
  }

  async getConversations(userId: string) {
    const { data: allMessages } = await supabase
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: false });

    if (!allMessages || allMessages.length === 0) return [];

    const conversationMap = new Map<string, { lastMessage: any; unreadCount: number }>();
    for (const msg of allMessages) {
      const otherId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
      if (!conversationMap.has(otherId)) {
        const unreadCount = allMessages.filter(m => m.sender_id === otherId && !m.read).length;
        conversationMap.set(otherId, { lastMessage: msg, unreadCount });
      }
    }

    const result = [];
    for (const [otherId, data] of conversationMap) {
      const { data: user } = await supabase.from("users").select("*").eq("id", otherId).single();
      if (user) {
        const acceptedApp = await this.getAcceptedApplicationBetween(userId, otherId);
        result.push({ user, ...data, campaignTitle: acceptedApp?.campaign?.title || null });
      }
    }
    return result;
  }

  async getMessages(userId1: string, userId2: string) {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .or(`and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`)
      .order("created_at", { ascending: true });
    return data || [];
  }

  async createMessage(data: { senderId: string; receiverId: string; text: string; campaignId?: string }) {
    const insertData: any = {
      sender_id: data.senderId,
      receiver_id: data.receiverId,
      text: data.text,
    };
    if (data.campaignId) insertData.campaign_id = data.campaignId;
    let { data: msg, error } = await supabaseAdmin.from("messages").insert(insertData).select().single();
    if (error && data.campaignId) {
      delete insertData.campaign_id;
      const retry = await supabaseAdmin.from("messages").insert(insertData).select().single();
      msg = retry.data;
      error = retry.error;
    }
    if (error) throw new Error(error.message);
    return msg;
  }

  async getAcceptedApplicationBetween(userId1: string, userId2: string) {
    const { data: app1 } = await supabase.from("applications")
      .select("*, campaign:campaigns!applications_campaign_id_fkey(*)")
      .eq("status", "accepted")
      .eq("influencer_id", userId1)
      .in("campaign_id", 
        (await supabase.from("campaigns").select("id").eq("brand_id", userId2)).data?.map((c: any) => c.id) || []
      )
      .limit(1);

    if (app1 && app1.length > 0) return app1[0];

    const { data: app2 } = await supabase.from("applications")
      .select("*, campaign:campaigns!applications_campaign_id_fkey(*)")
      .eq("status", "accepted")
      .eq("influencer_id", userId2)
      .in("campaign_id",
        (await supabase.from("campaigns").select("id").eq("brand_id", userId1)).data?.map((c: any) => c.id) || []
      )
      .limit(1);

    if (app2 && app2.length > 0) return app2[0];
    return null;
  }

  async markMessagesRead(senderId: string, receiverId: string) {
    await supabaseAdmin.from("messages").update({ read: true })
      .eq("sender_id", senderId)
      .eq("receiver_id", receiverId);
  }

  async toggleFavorite(userId: string, campaignId: string) {
    const { data: existing } = await supabase.from("favorites")
      .select("*")
      .eq("user_id", userId)
      .eq("campaign_id", campaignId);

    if (existing && existing.length > 0) {
      const ids = existing.map(f => f.id);
      await supabaseAdmin.from("favorites").delete().in("id", ids);
      return false;
    } else {
      await supabaseAdmin.from("favorites").insert({ user_id: userId, campaign_id: campaignId });
      return true;
    }
  }

  async getFavorites(userId: string) {
    const { data } = await supabase.from("favorites").select("campaign_id").eq("user_id", userId);
    const unique = [...new Set((data || []).map(f => f.campaign_id))];
    return unique;
  }

  async getFavoriteCounts() {
    const { data } = await supabase.from("favorites").select("campaign_id, user_id");
    const seen = new Set<string>();
    const counts: Record<string, number> = {};
    (data || []).forEach(f => {
      const key = `${f.user_id}:${f.campaign_id}`;
      if (!seen.has(key)) {
        seen.add(key);
        counts[f.campaign_id] = (counts[f.campaign_id] || 0) + 1;
      }
    });
    return counts;
  }

  async cleanupDuplicateFavorites() {
    const { data } = await supabase.from("favorites").select("*").order("created_at", { ascending: true });
    if (!data || data.length === 0) return;
    const seen = new Set<string>();
    const toDelete: string[] = [];
    for (const f of data) {
      const key = `${f.user_id}:${f.campaign_id}`;
      if (seen.has(key)) {
        toDelete.push(f.id);
      } else {
        seen.add(key);
      }
    }
    if (toDelete.length > 0) {
      await supabaseAdmin.from("favorites").delete().in("id", toDelete);
      console.log(`Cleaned up ${toDelete.length} duplicate favorites`);
    }
  }

  async getFavoritedCampaigns(userId: string) {
    const { data: favs } = await supabase.from("favorites").select("campaign_id").eq("user_id", userId);
    if (!favs || favs.length === 0) return [];
    const ids = favs.map(f => f.campaign_id);
    const { data: campaigns } = await supabase.from("campaigns").select("*, brand:users!campaigns_brand_id_fkey(*)").in("id", ids);
    return campaigns || [];
  }

  async getApplicationCounts() {
    const { data } = await supabase.from("applications").select("campaign_id");
    const counts: Record<string, number> = {};
    (data || []).forEach(a => {
      counts[a.campaign_id] = (counts[a.campaign_id] || 0) + 1;
    });
    return counts;
  }

  async deleteExpiredCampaigns() {
    const now = new Date().toISOString();
    const { data: expired } = await supabase
      .from("campaigns")
      .select("id")
      .not("expires_at", "is", null)
      .lt("expires_at", now);

    if (!expired || expired.length === 0) return 0;

    const ids = expired.map(c => c.id);
    await supabaseAdmin.from("favorites").delete().in("campaign_id", ids);
    try {
      await supabaseAdmin.from("messages").delete().in("campaign_id", ids);
    } catch (_) {}
    await supabaseAdmin.from("applications").delete().in("campaign_id", ids);
    await supabaseAdmin.from("campaigns").delete().in("id", ids);
    return ids.length;
  }

  // ============ MESSAGE REQUESTS ============
  async createMessageRequest(data: { senderId: string; receiverId: string; message: string; campaignId?: string }) {
    const insertData: any = {
      sender_id: data.senderId,
      receiver_id: data.receiverId,
      message: data.message,
      status: "pending",
    };
    if (data.campaignId) insertData.campaign_id = data.campaignId;
    const { data: req, error } = await supabaseAdmin.from("message_requests").insert(insertData).select().single();
    if (error) throw new Error(error.message);
    return req;
  }

  async getMessageRequest(id: string) {
    const { data } = await supabase.from("message_requests").select("*").eq("id", id).single();
    return data || undefined;
  }

  async getMessageRequestBetween(senderId: string, receiverId: string) {
    const { data } = await supabase.from("message_requests").select("*")
      .eq("sender_id", senderId).eq("receiver_id", receiverId).single();
    return data || undefined;
  }

  async getMessageRequestBetweenAny(userId1: string, userId2: string) {
    // Check both directions
    const { data: req1 } = await supabase.from("message_requests").select("*")
      .eq("sender_id", userId1).eq("receiver_id", userId2).single();
    if (req1) return req1;
    const { data: req2 } = await supabase.from("message_requests").select("*")
      .eq("sender_id", userId2).eq("receiver_id", userId1).single();
    return req2 || undefined;
  }

  async getPendingRequestsForUser(userId: string) {
    const { data } = await supabase.from("message_requests").select("*")
      .eq("receiver_id", userId).eq("status", "pending")
      .order("created_at", { ascending: false });
    return data || [];
  }

  async getSentRequests(userId: string) {
    const { data } = await supabase.from("message_requests").select("*")
      .eq("sender_id", userId)
      .order("created_at", { ascending: false });
    return data || [];
  }

  async respondToMessageRequest(id: string, status: "accepted" | "declined") {
    const { data, error } = await supabaseAdmin.from("message_requests").update({
      status,
      responded_at: new Date().toISOString(),
    }).eq("id", id).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async blockUser(blockerId: string, blockedId: string) {
    await supabaseAdmin.from("messages").delete()
      .or(`and(sender_id.eq.${blockerId},receiver_id.eq.${blockedId}),and(sender_id.eq.${blockedId},receiver_id.eq.${blockerId})`);
  }

  async isBlocked(_userId1: string, _userId2: string) {
    return false;
  }

  async getBlockedUsers(_userId: string) {
    return [] as string[];
  }
}

export const storage = new SupabaseStorage();