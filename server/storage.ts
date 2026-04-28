import crypto from "crypto";
import type { Query } from "firebase-admin/firestore";
import { db, bucket, getStorageBucketCandidates } from "./firebase";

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
  updateCampaign(id: string, updates: any): Promise<any | undefined>;
  getApplicationsByCampaign(campaignId: string): Promise<any[]>;
  getApplicationsByInfluencer(influencerId: string): Promise<any[]>;
  createApplication(data: { campaignId: string; influencerId: string }): Promise<any>;
  getApplication(id: string): Promise<any | undefined>;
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
  createMessageRequest(data: { senderId: string; receiverId: string; message: string; campaignId?: string }): Promise<any>;
  getMessageRequest(id: string): Promise<any | undefined>;
  getMessageRequestBetween(senderId: string, receiverId: string): Promise<any | undefined>;
  getMessageRequestBetweenAny(userId1: string, userId2: string): Promise<any | undefined>;
  getPendingRequestsForUser(userId: string): Promise<any[]>;
  getSentRequests(userId: string): Promise<any[]>;
  respondToMessageRequest(id: string, status: "accepted" | "declined"): Promise<any>;
  blockUser(blockerId: string, blockedId: string): Promise<void>;
  isBlocked(userId1: string, userId2: string): Promise<boolean>;
  getBlockedUsers(userId: string): Promise<string[]>;
  hasBlockBetween(userId1: string, userId2: string): Promise<boolean>;
  getBlockPeerIds(userId: string): Promise<Set<string>>;
  upsertBlock(blockerId: string, blockedId: string): Promise<void>;
  insertReview(row: {
    reviewer_id: string;
    reviewed_id: string;
    campaign_id?: string | null;
    application_id?: string | null;
    rating: number;
    comment: string | null;
  }): Promise<any>;
  listReviewsForUser(reviewedId: string): Promise<any[]>;
  getReviewEligibility(
    applicationId: string,
    sessionUserId: string,
  ): Promise<{ canReview: boolean; alreadyReviewed: boolean }>;
  updateUserAuthFields(
    userId: string,
    fields: Record<string, unknown>,
  ): Promise<void>;
  findUserByResetToken(token: string): Promise<{ id: string; reset_token_expires_at?: string } | undefined>;
  findUserByVerifyToken(token: string): Promise<{ id: string } | undefined>;
  deleteAllUserData(userId: string): Promise<void>;
}

function id() {
  return crypto.randomUUID();
}

export class FirebaseStorage implements IStorage {
  async getUser(userId: string) {
    const snap = await db.collection("users").doc(userId).get();
    return snap.exists ? snap.data() : undefined;
  }

  async getUserByEmail(email: string) {
    const q = await db.collection("users").where("email", "==", email).limit(1).get();
    if (q.empty) return undefined;
    return q.docs[0]!.data();
  }

  async getUserByUsername(username: string) {
    const q = await db.collection("users").where("username", "==", username).limit(1).get();
    if (q.empty) return undefined;
    return q.docs[0]!.data();
  }

  async createUser(user: any) {
    const docId = id();
    const row = {
      ...user,
      id: docId,
      onboarding_completed: user.onboarding_completed ?? false,
    };
    await db.collection("users").doc(docId).set(row);
    return row;
  }

  async updateUser(userId: string, updates: any) {
    const ref = db.collection("users").doc(userId);
    await ref.update(updates);
    const snap = await ref.get();
    return snap.exists ? snap.data() : undefined;
  }

  async searchUsers(query: string, role?: string) {
    let q: Query = db.collection("users");
    if (role) q = q.where("role", "==", role);
    const snap = await q.limit(60).get();
    const term = query.trim().toLowerCase();
    const rows = snap.docs.map((d) => d.data());
    if (!term) return rows.slice(0, 30);
    return rows
      .filter((u: any) => {
        const name = String(u.name || "").toLowerCase();
        const un = String(u.username || "").toLowerCase();
        return name.includes(term) || un.includes(term);
      })
      .slice(0, 30);
  }

  async getCampaign(campaignId: string) {
    const snap = await db.collection("campaigns").doc(campaignId).get();
    return snap.exists ? snap.data() : undefined;
  }

  async getCampaigns(filters?: { category?: string; compensationType?: string }) {
    const now = new Date().toISOString();
    const snap = await db.collection("campaigns").get();
    let list = snap.docs.map((d) => d.data());
    list.sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
    list = list.filter((c: any) => !c.expires_at || c.expires_at > now);
    if (filters?.compensationType) {
      list = list.filter((c: any) => c.compensation_type === filters.compensationType);
    }
    const result: any[] = [];
    for (const campaign of list) {
      if (filters?.category && campaign.categories && !campaign.categories.includes(filters.category)) continue;
      const brandSnap = await db.collection("users").doc(campaign.brand_id).get();
      const brand = brandSnap.data();
      if (brand) result.push({ ...campaign, brand });
    }
    return result;
  }

  async getCampaignsByBrand(brandId: string) {
    const snap = await db.collection("campaigns").where("brand_id", "==", brandId).get();
    const list = snap.docs.map((d) => d.data());
    list.sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
    return list;
  }

  async createCampaign(campaignData: any) {
    const docId = id();
    const row = {
      ...campaignData,
      id: docId,
      created_at: campaignData.created_at || new Date().toISOString(),
    };
    await db.collection("campaigns").doc(docId).set(row);
    return row;
  }

  async updateCampaign(campaignId: string, updates: any) {
    const ref = db.collection("campaigns").doc(campaignId);
    await ref.update(updates);
    const snap = await ref.get();
    return snap.exists ? snap.data() : undefined;
  }

  async getApplicationsByCampaign(campaignId: string) {
    const snap = await db.collection("applications").where("campaign_id", "==", campaignId).get();
    const result: any[] = [];
    for (const doc of snap.docs) {
      const app = doc.data();
      const infSnap = await db.collection("users").doc(app.influencer_id).get();
      const influencer = infSnap.data();
      if (influencer) result.push({ ...app, influencer });
    }
    return result;
  }

  async getApplicationsByInfluencer(influencerId: string) {
    const snap = await db.collection("applications").where("influencer_id", "==", influencerId).get();
    const result: any[] = [];
    for (const doc of snap.docs) {
      const app = doc.data();
      const campSnap = await db.collection("campaigns").doc(app.campaign_id).get();
      const campaign = campSnap.data();
      if (campaign) {
        const brandSnap = await db.collection("users").doc(campaign.brand_id).get();
        const brand = brandSnap.data();
        result.push({ ...app, campaign: { ...campaign, brand } });
      }
    }
    result.sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
    return result;
  }

  async createApplication(data: { campaignId: string; influencerId: string }) {
    const docId = id();
    const row = {
      id: docId,
      campaign_id: data.campaignId,
      influencer_id: data.influencerId,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    await db.collection("applications").doc(docId).set(row);
    return row;
  }

  async getApplication(appId: string) {
    const snap = await db.collection("applications").doc(appId).get();
    return snap.exists ? snap.data() : undefined;
  }

  async updateApplicationStatus(appId: string, status: string) {
    const ref = db.collection("applications").doc(appId);
    await ref.update({ status });
    const snap = await ref.get();
    return snap.exists ? snap.data() : undefined;
  }

  async getConversations(userId: string) {
    const sent = await db.collection("messages").where("sender_id", "==", userId).get();
    const recv = await db.collection("messages").where("receiver_id", "==", userId).get();
    const allMessages = [...sent.docs, ...recv.docs].map((d) => d.data());
    allMessages.sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });

    if (allMessages.length === 0) return [];

    const unreadCountByUser = new Map<string, number>();
    for (const msg of allMessages) {
      if (msg.sender_id !== userId && !msg.read) {
        unreadCountByUser.set(msg.sender_id, (unreadCountByUser.get(msg.sender_id) || 0) + 1);
      }
    }

    const conversationMap = new Map<string, { lastMessage: any; unreadCount: number }>();
    for (const msg of allMessages) {
      const otherId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
      if (!conversationMap.has(otherId)) {
        const unreadCount = unreadCountByUser.get(otherId) || 0;
        conversationMap.set(otherId, { lastMessage: msg, unreadCount });
      }
    }

    const entries = Array.from(conversationMap.entries());
    const conversations = await Promise.all(
      entries.map(async ([otherId, data]) => {
        const userSnap = await db.collection("users").doc(otherId).get();
        const user = userSnap.data();
        if (!user) return null;
        const acceptedApp = await this.getAcceptedApplicationBetween(userId, otherId);
        return { user, ...data, campaignTitle: acceptedApp?.campaign?.title || null };
      }),
    );

    return conversations.filter(Boolean) as any[];
  }

  async getMessages(userId1: string, userId2: string) {
    const a = await db
      .collection("messages")
      .where("sender_id", "==", userId1)
      .where("receiver_id", "==", userId2)
      .get();
    const b = await db
      .collection("messages")
      .where("sender_id", "==", userId2)
      .where("receiver_id", "==", userId1)
      .get();
    const list = [...a.docs, ...b.docs].map((d) => d.data());
    list.sort((x: any, y: any) => {
      const ta = new Date(x.created_at || 0).getTime();
      const tb = new Date(y.created_at || 0).getTime();
      return ta - tb;
    });
    return list;
  }

  async createMessage(data: { senderId: string; receiverId: string; text: string; campaignId?: string }) {
    const docId = id();
    const insertData: any = {
      id: docId,
      sender_id: data.senderId,
      receiver_id: data.receiverId,
      text: data.text,
      created_at: new Date().toISOString(),
      read: false,
    };
    if (data.campaignId) insertData.campaign_id = data.campaignId;
    await db.collection("messages").doc(docId).set(insertData);
    return insertData;
  }

  async getAcceptedApplicationBetween(userId1: string, userId2: string) {
    const campsSnap = await db.collection("campaigns").where("brand_id", "==", userId2).get();
    const campIds = campsSnap.docs.map((d) => d.id);
    if (campIds.length > 0) {
      for (const cid of campIds) {
        const q = await db
          .collection("applications")
          .where("campaign_id", "==", cid)
          .where("influencer_id", "==", userId1)
          .where("status", "==", "accepted")
          .limit(1)
          .get();
        if (!q.empty) {
          const app = q.docs[0]!.data();
          const campSnap = await db.collection("campaigns").doc(cid).get();
          return { ...app, campaign: campSnap.data() };
        }
      }
    }

    const camps2 = await db.collection("campaigns").where("brand_id", "==", userId1).get();
    const campIds2 = camps2.docs.map((d) => d.id);
    for (const cid of campIds2) {
      const q = await db
        .collection("applications")
        .where("campaign_id", "==", cid)
        .where("influencer_id", "==", userId2)
        .where("status", "==", "accepted")
        .limit(1)
        .get();
      if (!q.empty) {
        const app = q.docs[0]!.data();
        const campSnap = await db.collection("campaigns").doc(cid).get();
        return { ...app, campaign: campSnap.data() };
      }
    }
    return null;
  }

  async markMessagesRead(senderId: string, receiverId: string) {
    const snap = await db
      .collection("messages")
      .where("sender_id", "==", senderId)
      .where("receiver_id", "==", receiverId)
      .get();
    const batch = db.batch();
    snap.docs.forEach((doc) => batch.update(doc.ref, { read: true }));
    await batch.commit();
  }

  async toggleFavorite(userId: string, campaignId: string) {
    const existing = await db
      .collection("favorites")
      .where("user_id", "==", userId)
      .where("campaign_id", "==", campaignId)
      .get();
    if (!existing.empty) {
      const batch = db.batch();
      existing.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      return false;
    }
    const favId = id();
    await db.collection("favorites").doc(favId).set({
      id: favId,
      user_id: userId,
      campaign_id: campaignId,
      created_at: new Date().toISOString(),
    });
    return true;
  }

  async getFavorites(userId: string) {
    const snap = await db.collection("favorites").where("user_id", "==", userId).get();
    const ids = Array.from(new Set(snap.docs.map((d) => d.data().campaign_id)));
    return ids;
  }

  async getFavoriteCounts() {
    const snap = await db.collection("favorites").get();
    const seen = new Set<string>();
    const counts: Record<string, number> = {};
    for (const doc of snap.docs) {
      const f = doc.data();
      const key = `${f.user_id}:${f.campaign_id}`;
      if (!seen.has(key)) {
        seen.add(key);
        counts[f.campaign_id] = (counts[f.campaign_id] || 0) + 1;
      }
    }
    return counts;
  }

  async cleanupDuplicateFavorites() {
    const snap = await db.collection("favorites").get();
    if (snap.empty) return;
    const sorted = [...snap.docs].sort((a, b) => {
      const ta = new Date(a.data().created_at || 0).getTime();
      const tb = new Date(b.data().created_at || 0).getTime();
      return ta - tb;
    });
    const seen = new Set<string>();
    const batch = db.batch();
    let n = 0;
    for (const doc of sorted) {
      const f = doc.data();
      const key = `${f.user_id}:${f.campaign_id}`;
      if (seen.has(key)) {
        batch.delete(doc.ref);
        n++;
      } else {
        seen.add(key);
      }
    }
    if (n > 0) {
      await batch.commit();
      console.log(`Cleaned up ${n} duplicate favorites`);
    }
  }

  async getFavoritedCampaigns(userId: string) {
    const favs = await db.collection("favorites").where("user_id", "==", userId).get();
    if (favs.empty) return [];
    const ids = favs.docs.map((d) => d.data().campaign_id);
    const out: any[] = [];
    for (const cid of ids) {
      const cs = await db.collection("campaigns").doc(cid).get();
      const c = cs.data();
      if (!c) continue;
      const bs = await db.collection("users").doc(c.brand_id).get();
      const brand = bs.data();
      out.push({ ...c, brand });
    }
    return out;
  }

  async getApplicationCounts() {
    const snap = await db.collection("applications").get();
    const counts: Record<string, number> = {};
    for (const doc of snap.docs) {
      const a = doc.data();
      counts[a.campaign_id] = (counts[a.campaign_id] || 0) + 1;
    }
    return counts;
  }

  async deleteExpiredCampaigns() {
    const now = new Date().toISOString();
    const snap = await db.collection("campaigns").get();
    const expiredDocs = snap.docs.filter((d) => {
      const e = d.data().expires_at;
      return e != null && e !== "" && e < now;
    });
    if (expiredDocs.length === 0) return 0;
    const ids = expiredDocs.map((d) => d.id);
    const batch = db.batch();
    for (const cid of ids) {
      const favs = await db.collection("favorites").where("campaign_id", "==", cid).get();
      favs.docs.forEach((d) => batch.delete(d.ref));
      const msgs = await db.collection("messages").where("campaign_id", "==", cid).get();
      msgs.docs.forEach((d) => batch.delete(d.ref));
      const apps = await db.collection("applications").where("campaign_id", "==", cid).get();
      apps.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(db.collection("campaigns").doc(cid));
    }
    await batch.commit();
    return ids.length;
  }

  async createMessageRequest(data: { senderId: string; receiverId: string; message: string; campaignId?: string }) {
    const docId = id();
    const insertData: any = {
      id: docId,
      sender_id: data.senderId,
      receiver_id: data.receiverId,
      message: data.message,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    if (data.campaignId) insertData.campaign_id = data.campaignId;
    await db.collection("message_requests").doc(docId).set(insertData);
    return insertData;
  }

  async getMessageRequest(reqId: string) {
    const snap = await db.collection("message_requests").doc(reqId).get();
    return snap.exists ? snap.data() : undefined;
  }

  async getMessageRequestBetween(senderId: string, receiverId: string) {
    const q = await db
      .collection("message_requests")
      .where("sender_id", "==", senderId)
      .where("receiver_id", "==", receiverId)
      .limit(1)
      .get();
    return q.empty ? undefined : q.docs[0]!.data();
  }

  async getMessageRequestBetweenAny(userId1: string, userId2: string) {
    const a = await this.getMessageRequestBetween(userId1, userId2);
    if (a) return a;
    return await this.getMessageRequestBetween(userId2, userId1);
  }

  async getPendingRequestsForUser(userId: string) {
    const snap = await db
      .collection("message_requests")
      .where("receiver_id", "==", userId)
      .where("status", "==", "pending")
      .get();
    const rows = snap.docs.map((d) => d.data());
    rows.sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
    return rows;
  }

  async getSentRequests(userId: string) {
    const snap = await db.collection("message_requests").where("sender_id", "==", userId).get();
    const rows = snap.docs.map((d) => d.data());
    rows.sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
    return rows;
  }

  async respondToMessageRequest(reqId: string, status: "accepted" | "declined") {
    const ref = db.collection("message_requests").doc(reqId);
    await ref.update({
      status,
      responded_at: new Date().toISOString(),
    });
    const snap = await ref.get();
    return snap.data();
  }

  async blockUser(blockerId: string, blockedId: string) {
    const a = await db
      .collection("messages")
      .where("sender_id", "==", blockerId)
      .where("receiver_id", "==", blockedId)
      .get();
    const b = await db
      .collection("messages")
      .where("sender_id", "==", blockedId)
      .where("receiver_id", "==", blockerId)
      .get();
    const batch = db.batch();
    [...a.docs, ...b.docs].forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  async isBlocked(userId1: string, userId2: string) {
    const q1 = await db
      .collection("blocks")
      .where("blocker_id", "==", userId1)
      .where("blocked_id", "==", userId2)
      .limit(1)
      .get();
    if (!q1.empty) return true;
    const q2 = await db
      .collection("blocks")
      .where("blocker_id", "==", userId2)
      .where("blocked_id", "==", userId1)
      .limit(1)
      .get();
    return !q2.empty;
  }

  async getBlockedUsers(userId: string) {
    const a = await db.collection("blocks").where("blocker_id", "==", userId).get();
    const b = await db.collection("blocks").where("blocked_id", "==", userId).get();
    const ids = new Set<string>();
    a.docs.forEach((d) => ids.add(d.data().blocked_id));
    b.docs.forEach((d) => ids.add(d.data().blocker_id));
    return Array.from(ids);
  }

  async hasBlockBetween(userId1: string, userId2: string) {
    return this.isBlocked(userId1, userId2);
  }

  async getBlockPeerIds(userId: string) {
    const peers = new Set<string>();
    const a = await db.collection("blocks").where("blocker_id", "==", userId).get();
    const b = await db.collection("blocks").where("blocked_id", "==", userId).get();
    a.docs.forEach((d) => peers.add(d.data().blocked_id));
    b.docs.forEach((d) => peers.add(d.data().blocker_id));
    return peers;
  }

  async upsertBlock(blockerId: string, blockedId: string) {
    const existing = await db
      .collection("blocks")
      .where("blocker_id", "==", blockerId)
      .where("blocked_id", "==", blockedId)
      .limit(1)
      .get();
    if (!existing.empty) return;
    const bid = id();
    await db.collection("blocks").doc(bid).set({
      id: bid,
      blocker_id: blockerId,
      blocked_id: blockedId,
      created_at: new Date().toISOString(),
    });
  }

  async insertReview(row: {
    reviewer_id: string;
    reviewed_id: string;
    campaign_id?: string | null;
    application_id?: string | null;
    rating: number;
    comment: string | null;
  }) {
    const docId =
      row.application_id != null
        ? `rev_${row.reviewer_id}_${row.application_id}`
        : id();
    const ref = db.collection("reviews").doc(docId);
    const existing = await ref.get();
    if (existing.exists) {
      const err = new Error("ALREADY_REVIEWED");
      (err as any).code = "ALREADY_EXISTS";
      throw err;
    }
    const data = {
      id: docId,
      ...row,
      created_at: new Date().toISOString(),
    };
    await ref.set(data);
    return data;
  }

  async listReviewsForUser(reviewedId: string) {
    const snap = await db.collection("reviews").where("reviewed_id", "==", reviewedId).get();
    const rows = snap.docs.map((d) => d.data());
    rows.sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
    const out: any[] = [];
    for (const r of rows) {
      const rs = await db.collection("users").doc(r.reviewer_id).get();
      const u = rs.data();
      const reviewer = u
        ? { id: u.id, name: u.name, username: u.username, avatar: u.avatar }
        : null;
      out.push({ ...r, reviewer });
    }
    return out;
  }

  async getReviewEligibility(applicationId: string, sessionUserId: string) {
    const appSnap = await db.collection("applications").doc(applicationId).get();
    if (!appSnap.exists) return { canReview: false, alreadyReviewed: false };
    const app = appSnap.data()!;
    if (app.status !== "accepted") return { canReview: false, alreadyReviewed: false };
    const campSnap = await db.collection("campaigns").doc(app.campaign_id).get();
    const campaign = campSnap.data();
    const brandId = campaign?.brand_id;
    const isParticipant =
      app.influencer_id === sessionUserId || brandId === sessionUserId;
    if (!isParticipant) return { canReview: false, alreadyReviewed: false };
    const existing = await db
      .collection("reviews")
      .where("reviewer_id", "==", sessionUserId)
      .where("application_id", "==", applicationId)
      .limit(1)
      .get();
    const alreadyReviewed = !existing.empty;
    return { canReview: !alreadyReviewed, alreadyReviewed };
  }

  async updateUserAuthFields(userId: string, fields: Record<string, unknown>) {
    await db.collection("users").doc(userId).update(fields as any);
  }

  async findUserByResetToken(token: string) {
    const q = await db.collection("users").where("reset_token", "==", token).limit(1).get();
    if (q.empty) return undefined;
    const d = q.docs[0]!.data();
    return { id: d.id, reset_token_expires_at: d.reset_token_expires_at };
  }

  async findUserByVerifyToken(token: string) {
    const q = await db.collection("users").where("email_verify_token", "==", token).limit(1).get();
    if (q.empty) return undefined;
    return { id: q.docs[0]!.data().id };
  }

  async deleteAllUserData(userId: string) {
    const batchDelete = async (coll: string, field: string, val: string) => {
      const snap = await db.collection(coll).where(field, "==", val).get();
      const batch = db.batch();
      snap.docs.forEach((doc) => batch.delete(doc.ref));
      if (!snap.empty) await batch.commit();
    };

    const delOr = async (coll: string, a: string, b: string, v: string) => {
      const s1 = await db.collection(coll).where(a, "==", v).get();
      const s2 = await db.collection(coll).where(b, "==", v).get();
      const batch = db.batch();
      [...s1.docs, ...s2.docs].forEach((doc) => batch.delete(doc.ref));
      if (s1.size + s2.size > 0) await batch.commit();
    };

    await delOr("messages", "sender_id", "receiver_id", userId);
    await delOr("reviews", "reviewer_id", "reviewed_id", userId);
    await batchDelete("applications", "influencer_id", userId);
    await batchDelete("campaigns", "brand_id", userId);
    await batchDelete("favorites", "user_id", userId);
    await delOr("message_requests", "sender_id", "receiver_id", userId);
    await delOr("blocks", "blocker_id", "blocked_id", userId);
    await db.collection("users").doc(userId).delete();
  }

}

export const storage = new FirebaseStorage();

async function uploadBufferToSupabasePublic(path: string, buffer: Buffer, contentType: string): Promise<string> {
  const baseUrl = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "public";

  if (!baseUrl || !serviceRoleKey) {
    throw new Error("Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }

  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  const encodedPath = path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const uploadUrl = `${normalizedBaseUrl}/storage/v1/object/${bucketName}/${encodedPath}`;

  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceRoleKey}`,
      apikey: serviceRoleKey,
      "Content-Type": contentType,
      "x-upsert": "true",
    },
    body: buffer,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(`Supabase upload failed (${response.status}): ${errorBody || response.statusText}`);
  }

  return `${normalizedBaseUrl}/storage/v1/object/public/${bucketName}/${encodedPath}`;
}

/** Public URL for an object uploaded to the default Firebase Storage bucket */
export async function uploadBufferPublic(path: string, buffer: Buffer, contentType: string): Promise<string> {
  const bucketCandidates = getStorageBucketCandidates();
  let lastError: unknown;

  for (const bucketName of bucketCandidates) {
    try {
      const selectedBucket = bucket(bucketName);
      const file = selectedBucket.file(path);
      await file.save(buffer, {
        contentType,
        resumable: false,
        metadata: { cacheControl: "public, max-age=31536000" },
      });
      await file.makePublic();
      return `https://storage.googleapis.com/${selectedBucket.name}/${encodeURI(path)}`;
    } catch (error) {
      lastError = error;
      const message = String((error as any)?.message || "");
      if (
        message.includes("bucket does not exist") ||
        message.includes("The specified bucket does not exist")
      ) {
        continue;
      }
      throw error;
    }
  }

  try {
    return await uploadBufferToSupabasePublic(path, buffer, contentType);
  } catch (supabaseError) {
    if (lastError instanceof Error) {
      throw new Error(`${lastError.message} | Supabase fallback failed: ${(supabaseError as Error).message}`);
    }
    throw supabaseError;
  }
}
