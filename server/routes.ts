import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerSchema, loginSchema, insertMessageSchema, updateProfileSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";
import multer from "multer";
import { supabaseAdmin } from "./supabase";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function enrichCampaign(c: any) {
  const reqs = c.requirements || [];
  const extras: any = {};
  const cleanReqs: string[] = [];
  for (const r of reqs) {
    if (typeof r === 'string' && r.startsWith('__')) {
      const [key, ...rest] = r.substring(2).split(':');
      extras[key] = rest.join(':');
    } else {
      cleanReqs.push(r);
    }
  }
  return {
    ...c,
    requirements: cleanReqs,
    duration_days: extras.durationDays ? parseInt(extras.durationDays) : null,
    expires_at: extras.expiresAt || null,
    min_followers: c.compensation_description || null,
    campaign_meta: extras,
  };
}

function convertKeys(obj: any): any {
  if (Array.isArray(obj)) return obj.map(convertKeys);
  if (obj !== null && typeof obj === "object" && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [snakeToCamel(k), convertKeys(v)])
    );
  }
  return obj;
}

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const PgStore = connectPgSimple(session);
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  app.use(
    session({
      store: new PgStore({ pool, createTableIfMissing: true }),
      secret: process.env.SESSION_SECRET || "fame4help-secret-key-change-in-prod",
      resave: true,
      saveUninitialized: false,
      rolling: true,
      cookie: { 
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        httpOnly: true, 
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
      },
    })
  );

  // Create blocks table in local PG
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS blocks (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        blocker_id TEXT NOT NULL,
        blocked_id TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT now(),
        UNIQUE(blocker_id, blocked_id)
      )
    `);
  } catch (err: any) {
    console.log("blocks table setup:", err.message);
  }

  // ============ AUTH ============
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });

      const { email, password, name, role } = parsed.data;
      if (!email?.trim()) return res.status(400).json({ message: "Email is required" });
      if (!password?.trim()) return res.status(400).json({ message: "Password is required" });
      if (!name?.trim()) return res.status(400).json({ message: "Name is required" });

      const existing = await storage.getUserByEmail(email);
      if (existing) return res.status(409).json({ message: "Email already in use" });

      const hashed = await bcrypt.hash(password, 10);
      let username = email.split("@")[0] + Math.floor(Math.random() * 1000);
      if (username.length > 20) username = username.substring(0, 20);
      const user = await storage.createUser({ email, password: hashed, name, username, role });

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.status(201).json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });

      const { email, password } = parsed.data;
      if (!email?.trim()) return res.status(400).json({ message: "Email is required" });
      if (!password?.trim()) return res.status(400).json({ message: "Password is required" });

      const user = await storage.getUserByEmail(email);
      if (!user) return res.status(401).json({ message: "Invalid credentials" });

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(401).json({ message: "Invalid credentials" });

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ ok: true });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session?.userId) return res.status(401).json({ message: "Not authenticated" });
    const user = await storage.getUser(req.session.userId);
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    const { password: _, ...safeUser } = user;
    res.json(convertKeys(safeUser));
  });

  // ============ USERS ============
  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const { password: _, ...safeUser } = user;
    res.json(convertKeys(safeUser));
  });

  app.patch("/api/users/me", requireAuth, async (req, res) => {
    try {
      const body = req.body;
      const updateData: any = {};
      if (body.username !== undefined) updateData.username = body.username;
      if (body.name !== undefined) updateData.name = body.name;
      if (body.bio !== undefined) updateData.bio = body.bio;
      if (body.avatar !== undefined) updateData.avatar = body.avatar;
      if (body.categories !== undefined) updateData.categories = body.categories;
      if (body.platforms !== undefined) updateData.platforms = body.platforms;
      if (body.rateRange !== undefined) updateData.rate_range = body.rateRange;
      if (body.photos !== undefined) updateData.photos = body.photos;
      if (body.achievements !== undefined) updateData.achievements = body.achievements;
      if (body.contactEmail !== undefined) updateData.contact_email = body.contactEmail;
      if (body.socialLinks !== undefined) updateData.social_links = body.socialLinks;

      const user = await storage.updateUser(req.session.userId!, updateData);
      if (!user) return res.status(404).json({ message: "User not found" });
      const { password: _, ...safeUser } = user;
      res.json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/users", async (req, res) => {
    const { q, role } = req.query;
    const results = await storage.searchUsers(String(q || ""), role ? String(role) : undefined);
    res.json(convertKeys(results.map(({ password: _, ...u }: any) => u)));
  });

  // ============ CAMPAIGNS ============
  app.get("/api/campaigns", async (req, res) => {
    const { category, type } = req.query;
    const result = await storage.getCampaigns({
      category: category ? String(category) : undefined,
      compensationType: type ? String(type) : undefined,
    });
    res.json(convertKeys(result.map((c: any) => {
      const { password: _, ...brand } = c.brand;
      return enrichCampaign({ ...c, brand });
    })));
  });

  app.get("/api/campaigns/brand/me", requireAuth, async (req, res) => {
    const result = await storage.getCampaignsByBrand(req.session.userId!);
    res.json(convertKeys(result.map(enrichCampaign)));
  });

  app.get("/api/campaigns/user/:userId", async (req, res) => {
    const result = await storage.getCampaignsByBrand(req.params.userId);
    res.json(convertKeys(result.map(enrichCampaign)));
  });

  app.get("/api/campaigns/:id", async (req, res) => {
    const campaign = await storage.getCampaign(req.params.id);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    const brandUser = await storage.getUser(campaign.brand_id);
    const { password: _, ...brand } = brandUser || {} as any;
    res.json(convertKeys(enrichCampaign({ ...campaign, brand })));
  });

  app.post("/api/campaigns", requireAuth, async (req, res) => {
    try {
      const { title, description, categories, requirements, compensationType, compensationValue, compensationDescription, image, minFollowers, durationDays } = req.body;
      if (!title || !description || !compensationType) {
        return res.status(400).json({ message: "Title, description and compensation type are required" });
      }
      const days = durationDays ? parseInt(durationDays) : null;
      let expiresAt = null;
      if (days && days > 0 && days <= 30) {
        expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      }
      const reqs = Array.isArray(requirements) ? [...requirements] : [];
      if (days) reqs.push(`__durationDays:${days}`);
      if (expiresAt) reqs.push(`__expiresAt:${expiresAt}`);
      const campaign = await storage.createCampaign({
        brand_id: req.session.userId,
        title,
        description,
        categories: categories || [],
        requirements: reqs,
        compensation_type: compensationType,
        compensation_value: compensationValue || null,
        compensation_description: minFollowers || null,
        image: image || null,
      });
      res.status(201).json(convertKeys(campaign));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ============ APPLICATIONS ============
  app.post("/api/applications", requireAuth, async (req, res) => {
    try {
      const { campaignId, message } = req.body;
      if (!campaignId) return res.status(400).json({ message: "campaignId required" });

      const campaign = await storage.getCampaign(campaignId);
      if (!campaign) return res.status(404).json({ message: "Campaign not found" });

      const campaignMinFollowers = campaign.compensation_description;
      if (campaignMinFollowers) {
        const { getFollowersRangeIndex } = await import("../shared/schema");
        const user = await storage.getUser(req.session.userId!);
        const userRange = user?.social_links?.followersRange || null;
        const userIdx = getFollowersRangeIndex(userRange);
        const minIdx = getFollowersRangeIndex(campaignMinFollowers);
        if (userIdx < minIdx) {
          return res.status(403).json({ message: `Wymagana minimalna ilość followersów: ${campaignMinFollowers}. Twój zakres: ${userRange || "nie ustawiony"}.` });
        }
      }

      const app = await storage.createApplication({ campaignId, influencerId: req.session.userId! });

      if (message && message.trim()) {
        await storage.createMessage({
          senderId: req.session.userId!,
          receiverId: campaign.brand_id,
          text: message.trim(),
          campaignId,
        });
      }

      res.status(201).json(convertKeys(app));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/applications/campaign/:campaignId", requireAuth, async (req, res) => {
    const campaign = await storage.getCampaign(req.params.campaignId);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    if (campaign.brand_id !== req.session.userId) {
      return res.status(403).json({ message: "Tylko autor ogłoszenia może zobaczyć zgłoszenia" });
    }
    const apps = await storage.getApplicationsByCampaign(req.params.campaignId);
    res.json(convertKeys(apps.map((a: any) => {
      const { password: _, ...inf } = a.influencer;
      return { ...a, influencer: inf };
    })));
  });

  app.get("/api/applications/me", requireAuth, async (req, res) => {
    const apps = await storage.getApplicationsByInfluencer(req.session.userId!);
    res.json(convertKeys(apps));
  });

  app.patch("/api/applications/:id/status", requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["accepted", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid status" });
      
      const app = await storage.updateApplicationStatus(req.params.id, status);
      if (!app) return res.status(404).json({ message: "Application not found" });

      const campaign = await storage.getCampaign(app.campaign_id);
      if (campaign) {
        const title = campaign.title;
        const text = status === "accepted" 
          ? `🎉 Gratulacje! Twoje zgłoszenie do kampanii '${title}' zostało zaakceptowane! Możesz teraz rozpocząć współpracę.`
          : `Niestety, Twoje zgłoszenie do kampanii '${title}' zostało odrzucone. Nie zrażaj się i próbuj dalej!`;

        await storage.createMessage({
          senderId: req.session.userId!,
          receiverId: app.influencer_id,
          text,
          campaignId: app.campaign_id,
        });
      }

      res.json(convertKeys(app));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ============ MESSAGES ============
  app.get("/api/messages/conversations", requireAuth, async (req, res) => {
    const convos = await storage.getConversations(req.session.userId!);
    const { rows: blockRows } = await pool.query(
      "SELECT blocker_id, blocked_id FROM blocks WHERE blocker_id = $1 OR blocked_id = $1",
      [req.session.userId!]
    );
    const blockedIds = new Set(blockRows.map((r: any) => r.blocker_id === req.session.userId! ? r.blocked_id : r.blocker_id));
    const filtered = convos.filter((c: any) => !blockedIds.has(c.user.id));
    res.json(convertKeys(filtered.map((c: any) => {
      const { password: _, ...user } = c.user;
      return { ...c, user };
    })));
  });

  app.get("/api/messages/campaign-context/:userId", requireAuth, async (req, res) => {
    const app = await storage.getAcceptedApplicationBetween(req.session.userId!, req.params.userId);
    if (!app) return res.json(null);
    res.json(convertKeys(app));
  });

  app.get("/api/messages/:userId", requireAuth, async (req, res) => {
    const msgs = await storage.getMessages(req.session.userId!, req.params.userId);
    await storage.markMessagesRead(req.params.userId, req.session.userId!);
    res.json(convertKeys(msgs));
  });

  app.post("/api/messages", requireAuth, async (req, res) => {
    try {
      const parsed = insertMessageSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });

      const receiverId = parsed.data.receiverId;

      const { rows: blockRows } = await pool.query(
        "SELECT id FROM blocks WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1) LIMIT 1",
        [req.session.userId!, receiverId]
      );
      if (blockRows.length > 0) {
        return res.status(403).json({ message: "Nie możesz wysłać wiadomości do tego użytkownika." });
      }

      const acceptedApp = await storage.getAcceptedApplicationBetween(req.session.userId!, receiverId);
      if (!acceptedApp) {
        return res.status(403).json({ message: "Możesz pisać tylko z osobami, z którymi masz zaakceptowaną współpracę." });
      }

      const msg = await storage.createMessage({
        senderId: req.session.userId!,
        receiverId: parsed.data.receiverId,
        text: parsed.data.text,
      });
      res.status(201).json(convertKeys(msg));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ============ BLOCKS ============
  app.post("/api/blocks/:userId", requireAuth, async (req, res) => {
    try {
      const blockerId = req.session.userId!;
      const blockedId = req.params.userId;
      if (blockerId === blockedId) return res.status(400).json({ message: "Nie możesz zablokować siebie" });

      await pool.query(
        "INSERT INTO blocks (blocker_id, blocked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [blockerId, blockedId]
      );
      await storage.blockUser(blockerId, blockedId);
      res.json({ blocked: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/blocks/check/:userId", requireAuth, async (req, res) => {
    const userId = req.session.userId!;
    const otherId = req.params.userId;
    const { rows } = await pool.query(
      "SELECT id FROM blocks WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1) LIMIT 1",
      [userId, otherId]
    );
    res.json({ blocked: rows.length > 0 });
  });

  // ============ FAVORITES ============
  app.post("/api/favorites/toggle", requireAuth, async (req, res) => {
    const { campaignId } = req.body;
    if (!campaignId) return res.status(400).json({ message: "campaignId required" });
    const isFav = await storage.toggleFavorite(req.session.userId!, campaignId);
    res.json({ favorited: isFav });
  });

  app.get("/api/favorites", requireAuth, async (req, res) => {
    const favs = await storage.getFavorites(req.session.userId!);
    res.json(favs);
  });

  app.get("/api/favorites/counts", async (_req, res) => {
    const counts = await storage.getFavoriteCounts();
    res.json(counts);
  });

  app.get("/api/applications/counts", async (_req, res) => {
    const counts = await storage.getApplicationCounts();
    res.json(counts);
  });

  app.get("/api/favorites/campaigns", requireAuth, async (req, res) => {
    const campaigns = await storage.getFavoritedCampaigns(req.session.userId!);
    res.json(convertKeys(campaigns.map(enrichCampaign)));
  });

  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
        cb(new Error('Dozwolone formaty: JPEG, PNG, WebP, GIF'));
        return;
      }
      cb(null, true);
    },
  });

  app.post("/api/upload/avatar", requireAuth, upload.single("avatar"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });

      if (!ALLOWED_IMAGE_TYPES.includes(req.file.mimetype)) {
        return res.status(400).json({ message: "Niedozwolony format pliku. Użyj JPEG, PNG, WebP lub GIF." });
      }

      const userId = req.session.userId!;
      const ext = req.file.mimetype.split("/")[1] === "jpeg" ? "jpg" : req.file.mimetype.split("/")[1];
      const fileName = `${userId}-${Date.now()}.${ext}`;

      const { error } = await supabaseAdmin.storage
        .from("avatars")
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: true,
        });

      if (error) {
        return res.status(500).json({ message: `Upload failed: ${error.message}` });
      }

      const { data: publicData } = supabaseAdmin.storage.from("avatars").getPublicUrl(fileName);
      const avatarUrl = publicData.publicUrl;

      const user = await storage.updateUser(userId, { avatar: avatarUrl });
      if (!user) return res.status(404).json({ message: "User not found" });
      const { password: _, ...safeUser } = user;
      res.json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/upload/portfolio", requireAuth, upload.single("image"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });

      if (!ALLOWED_IMAGE_TYPES.includes(req.file.mimetype)) {
        return res.status(400).json({ message: "Niedozwolony format pliku. Użyj JPEG, PNG, WebP lub GIF." });
      }

      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const currentPosts = (user.achievements as any[]) || [];
      if (currentPosts.length >= 3) {
        return res.status(400).json({ message: "Maksymalnie 3 zdjęcia w portfolio" });
      }

      const ext = req.file.mimetype.split("/")[1] === "jpeg" ? "jpg" : req.file.mimetype.split("/")[1];
      const fileName = `portfolio-${userId}-${Date.now()}.${ext}`;

      const { error } = await supabaseAdmin.storage
        .from("avatars")
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: true,
        });

      if (error) {
        return res.status(500).json({ message: `Upload failed: ${error.message}` });
      }

      const { data: publicData } = supabaseAdmin.storage.from("avatars").getPublicUrl(fileName);
      const imageUrl = publicData.publicUrl;

      const newPosts = [...currentPosts, { image: imageUrl }];
      const updated = await storage.updateUser(userId, { achievements: newPosts });
      if (!updated) return res.status(404).json({ message: "User not found" });
      const { password: _, ...safeUser } = updated;
      res.json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/portfolio/:index", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const index = parseInt(req.params.index);
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const currentPosts = (user.achievements as any[]) || [];
      if (index < 0 || index >= currentPosts.length) {
        return res.status(400).json({ message: "Invalid index" });
      }

      const newPosts = currentPosts.filter((_: any, i: number) => i !== index);
      const updated = await storage.updateUser(userId, { achievements: newPosts });
      if (!updated) return res.status(404).json({ message: "User not found" });
      const { password: _, ...safeUser } = updated;
      res.json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.use((err: any, _req: any, res: any, next: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: "Plik jest za duży. Maksymalny rozmiar to 5 MB." });
      }
      return res.status(400).json({ message: `Błąd uploadu: ${err.message}` });
    }
    if (err.message && err.message.includes('Dozwolone formaty')) {
      return res.status(400).json({ message: err.message });
    }
    next(err);
  });

  return httpServer;
}