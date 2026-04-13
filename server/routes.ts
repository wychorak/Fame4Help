import express from "express";
import type { Express } from "express";
import { type Server } from "http";
import { storage, uploadBufferPublic } from "./storage";
import { registerSchema, loginSchema, insertMessageSchema, updateProfileSchema } from "@shared/schema";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import session from "express-session";
import MemoryStore from "memorystore";
import multer from "multer";
import { sendPasswordResetEmail, sendVerificationEmail } from "./email";
import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('WSTAW')
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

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
      // legacy hack — parsuj stare wpisy z requirements dla wstecznej kompatybilności
      const [key, ...rest] = r.substring(2).split(':');
      extras[key] = rest.join(':');
    } else {
      cleanReqs.push(r);
    }
  }
  return {
    ...c,
    requirements: cleanReqs,
    // preferuj prawdziwe kolumny DB, fallback na stary hack z requirements
    duration_days: c.duration_days ?? (extras.durationDays ? parseInt(extras.durationDays) : null),
    expires_at: c.expires_at ?? extras.expiresAt ?? null,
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
  const MemStore = MemoryStore(session);

  app.use(
    session({
      store: new MemStore({ checkPeriod: 86400000 }), // czyści wygasłe sesje co 24h
      secret: process.env.SESSION_SECRET || "dev-secret-only",
      resave: false,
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

  // ============ AUTH ============
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Zbyt wiele prób logowania. Spróbuj ponownie za 15 minut." },
  });

  const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Zbyt wiele prób rejestracji. Spróbuj ponownie za godzinę." },
  });

  app.post("/api/auth/register", registerLimiter, async (req, res) => {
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
      const verifyToken = crypto.randomBytes(32).toString("hex");
      const user = await storage.createUser({ email, password: hashed, name, username, role, email_verify_token: verifyToken });

      // Send verification email (non-blocking)
      sendVerificationEmail(email, verifyToken).catch(() => {});

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.status(201).json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", loginLimiter, async (req, res) => {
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

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email?.trim()) return res.status(400).json({ message: "Email jest wymagany" });
      const user = await storage.getUserByEmail(email.trim().toLowerCase());
      // Always return success to prevent email enumeration
      if (user) {
        const token = crypto.randomBytes(32).toString("hex");
        const expires = new Date(Date.now() + 60 * 60 * 1000); // 1h
        await storage.updateUserAuthFields(user.id, {
          reset_token: token,
          reset_token_expires_at: expires.toISOString(),
        });
        await sendPasswordResetEmail(email.trim(), token);
      }
      res.json({ ok: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      if (!token || !password) return res.status(400).json({ message: "Token i hasło są wymagane" });
      if (password.length < 8) return res.status(400).json({ message: "Hasło musi mieć minimum 8 znaków" });

      const user = await storage.findUserByResetToken(token);

      if (!user) return res.status(400).json({ message: "Nieprawidłowy lub wygasły link" });
      if (new Date(user.reset_token_expires_at!) < new Date()) {
        return res.status(400).json({ message: "Link wygasł. Wyślij nowe żądanie resetowania." });
      }

      const hashed = await bcrypt.hash(password, 10);
      await storage.updateUserAuthFields(user.id, {
        password: hashed,
        reset_token: null,
        reset_token_expires_at: null,
      });

      res.json({ ok: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/auth/verify-email", async (req, res) => {
    try {
      const { token } = req.query as { token: string };
      if (!token) return res.status(400).json({ message: "Token jest wymagany" });

      const user = await storage.findUserByVerifyToken(token);

      if (!user) return res.status(400).json({ message: "Nieprawidłowy link weryfikacyjny" });

      await storage.updateUserAuthFields(user.id, {
        is_email_verified: true,
        email_verify_token: null,
      });

      res.json({ ok: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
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
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
      const body = parsed.data;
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

  app.delete("/api/users/me", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      await storage.deleteAllUserData(userId);
      req.session.destroy(() => {});
      res.json({ message: "Konto zostało usunięte" });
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
      const { title, description, categories, requirements, compensationType, compensationValue, compensationDescription, image, minFollowers, durationDays, isPremium, premiumColor } = req.body;
      if (!title || !description || !compensationType) {
        return res.status(400).json({ message: "Title, description and compensation type are required" });
      }
      const days = durationDays ? parseInt(durationDays) : null;
      const expiresAt = (days && days > 0 && days <= 30)
        ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
        : null;
      const reqs = Array.isArray(requirements) ? [...requirements] : [];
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
        duration_days: days || null,
        expires_at: expiresAt || null,
        is_premium: isPremium || false,
        premium_color: isPremium && premiumColor ? premiumColor : null,
      });
      res.status(201).json(convertKeys(campaign));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch("/api/campaigns/:id", requireAuth, async (req, res) => {
    try {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) return res.status(404).json({ message: "Campaign not found" });
      if (campaign.brand_id !== req.session.userId) {
        return res.status(403).json({ message: "Nie masz uprawnień do edycji tego ogłoszenia" });
      }

      const { title, description, categories, requirements, compensationType, compensationValue, minFollowers, durationDays, isPremium, premiumColor } = req.body;

      const days = durationDays ? parseInt(durationDays) : null;
      const expiresAt = (days && days > 0 && days <= 30)
        ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
        : null;
      const reqs = Array.isArray(requirements) ? [...requirements] : [];

      const updated = await storage.updateCampaign(req.params.id, {
        title,
        description,
        categories: categories || [],
        requirements: reqs,
        compensation_type: compensationType,
        compensation_value: compensationValue || null,
        compensation_description: minFollowers || null,
        image: campaign.image,
        duration_days: days || null,
        expires_at: expiresAt || null,
        is_premium: isPremium || false,
        premium_color: isPremium && premiumColor ? premiumColor : null,
      });
      res.json(convertKeys(updated));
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

      // Nie można aplikować do własnego ogłoszenia
      if (campaign.brand_id === req.session.userId) {
        return res.status(400).json({ message: "Nie możesz aplikować do własnego ogłoszenia" });
      }

      const existingApps = await storage.getApplicationsByInfluencer(req.session.userId!);
      const alreadyApplied = existingApps.some((a: any) => a.campaign_id === campaignId);
      if (alreadyApplied) {
        return res.status(409).json({ message: "Już aplikowałeś do tej kampanii" });
      }

      // Sprawdzenie followersów tylko dla twórców (nie dla marek)
      const currentUser = await storage.getUser(req.session.userId!);
      const isBrandApplicant = currentUser?.role === "brand";

      if (!isBrandApplicant) {
        const campaignMinFollowers = campaign.compensation_description;
        if (campaignMinFollowers) {
          const { getFollowersRangeIndex } = await import("../shared/schema");
          const userRange = currentUser?.social_links?.followersRange || null;
          const userIdx = getFollowersRangeIndex(userRange);
          const minIdx = getFollowersRangeIndex(campaignMinFollowers);
          if (userIdx < minIdx) {
            return res.status(403).json({ message: `Wymagana minimalna ilość followersów: ${campaignMinFollowers}. Twój zakres: ${userRange || "nie ustawiony"}.` });
          }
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

      const existingApp = await storage.getApplication(req.params.id);
      if (!existingApp) return res.status(404).json({ message: "Application not found" });

      const campaign = await storage.getCampaign(existingApp.campaign_id);
      if (!campaign || campaign.brand_id !== req.session.userId) {
        return res.status(403).json({ message: "Brak uprawnień do zmiany statusu tej aplikacji" });
      }

      const app = await storage.updateApplicationStatus(req.params.id, status);
      if (!app) return res.status(404).json({ message: "Application not found" });

      // campaign already fetched above, reuse it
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

  // ============ MESSAGE REQUESTS ============
  app.post("/api/message-requests", requireAuth, async (req, res) => {
    try {
      const { receiverId, message } = req.body;
      if (!receiverId || !message?.trim()) {
        return res.status(400).json({ message: "receiverId i message są wymagane" });
      }
      if (receiverId === req.session.userId) {
        return res.status(400).json({ message: "Nie możesz wysłać prośby do siebie" });
      }

      // Check blocks
      const reqBlocked = await storage.hasBlockBetween(req.session.userId!, receiverId);
      if (reqBlocked) {
        return res.status(403).json({ message: "Nie możesz wysłać prośby do tego użytkownika." });
      }

      // Check if already have accepted collaboration (no request needed)
      const acceptedApp = await storage.getAcceptedApplicationBetween(req.session.userId!, receiverId);
      if (acceptedApp) {
        return res.status(400).json({ message: "Masz już zaakceptowaną współpracę — możesz pisać bezpośrednio." });
      }

      // Check if request already exists in either direction
      const existing = await storage.getMessageRequestBetweenAny(req.session.userId!, receiverId);
      if (existing) {
        if (existing.status === "pending") {
          return res.status(409).json({ message: "Prośba o wiadomość już istnieje." });
        }
        if (existing.status === "accepted") {
          return res.status(400).json({ message: "Prośba została już zaakceptowana — możesz pisać." });
        }
        if (existing.status === "declined") {
          return res.status(403).json({ message: "Prośba o wiadomość została wcześniej odrzucona." });
        }
      }

      const request = await storage.createMessageRequest({
        senderId: req.session.userId!,
        receiverId,
        message: message.trim(),
      });
      res.status(201).json(convertKeys(request));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/message-requests/pending", requireAuth, async (req, res) => {
    try {
      const requests = await storage.getPendingRequestsForUser(req.session.userId!);
      // Enrich with sender info
      const enriched = [];
      for (const r of requests) {
        const sender = await storage.getUser(r.sender_id);
        if (sender) {
          const { password: _, ...safeSender } = sender;
          enriched.push({ ...r, sender: safeSender });
        }
      }
      res.json(convertKeys(enriched));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/message-requests/count", requireAuth, async (req, res) => {
    try {
      const requests = await storage.getPendingRequestsForUser(req.session.userId!);
      res.json({ count: requests.length });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/message-requests/status/:userId", requireAuth, async (req, res) => {
    try {
      const request = await storage.getMessageRequestBetweenAny(req.session.userId!, req.params.userId);
      res.json(request ? convertKeys(request) : null);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch("/api/message-requests/:id", requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["accepted", "declined"].includes(status)) {
        return res.status(400).json({ message: "Status musi być 'accepted' lub 'declined'" });
      }

      const request = await storage.getMessageRequest(req.params.id);
      if (!request) return res.status(404).json({ message: "Prośba nie znaleziona" });
      if (request.receiver_id !== req.session.userId) {
        return res.status(403).json({ message: "Tylko odbiorca może odpowiedzieć na prośbę" });
      }
      if (request.status !== "pending") {
        return res.status(400).json({ message: "Na tę prośbę już odpowiedziano" });
      }

      const updated = await storage.respondToMessageRequest(req.params.id, status);

      // If accepted, create initial message from the request
      if (status === "accepted") {
        await storage.createMessage({
          senderId: request.sender_id,
          receiverId: request.receiver_id,
          text: request.message,
        });
      }

      res.json(convertKeys(updated));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ============ MESSAGES ============
  app.get("/api/messages/conversations", requireAuth, async (req, res) => {
    const convos = await storage.getConversations(req.session.userId!);
    const blockedIds = await storage.getBlockPeerIds(req.session.userId!);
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

      const msgBlocked = await storage.hasBlockBetween(req.session.userId!, receiverId);
      if (msgBlocked) {
        return res.status(403).json({ message: "Nie możesz wysłać wiadomości do tego użytkownika." });
      }

      const acceptedApp = await storage.getAcceptedApplicationBetween(req.session.userId!, receiverId);
      const acceptedRequest = await storage.getMessageRequestBetweenAny(req.session.userId!, receiverId);
      const hasAcceptedRequest = acceptedRequest && acceptedRequest.status === "accepted";
      if (!acceptedApp && !hasAcceptedRequest) {
        return res.status(403).json({ message: "Najpierw wyślij prośbę o wiadomość lub uzyskaj zaakceptowaną współpracę." });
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

      await storage.upsertBlock(blockerId, blockedId);
      await storage.blockUser(blockerId, blockedId);
      res.json({ blocked: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/blocks/check/:userId", requireAuth, async (req, res) => {
    const userId = req.session.userId!;
    const otherId = req.params.userId;
    const blocked = await storage.hasBlockBetween(userId, otherId);
    res.json({ blocked });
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

      let avatarUrl: string;
      try {
        avatarUrl = await uploadBufferPublic(`avatars/${fileName}`, req.file.buffer, req.file.mimetype);
      } catch (e: any) {
        return res.status(500).json({ message: `Upload failed: ${e.message || String(e)}` });
      }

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

      let imageUrl: string;
      try {
        imageUrl = await uploadBufferPublic(`avatars/${fileName}`, req.file.buffer, req.file.mimetype);
      } catch (e: any) {
        return res.status(500).json({ message: `Upload failed: ${e.message || String(e)}` });
      }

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

  // ============ REVIEWS ============
  app.post("/api/reviews", requireAuth, async (req, res) => {
    try {
      const { reviewedId, campaignId, applicationId, rating, comment } = req.body;
      if (!reviewedId || !rating) return res.status(400).json({ message: "reviewedId i rating są wymagane" });
      if (rating < 1 || rating > 5) return res.status(400).json({ message: "Ocena musi być między 1 a 5" });
      if (req.session.userId === reviewedId) return res.status(400).json({ message: "Nie możesz ocenić siebie" });

      try {
        const uid = req.session.userId!;
        const data = await storage.insertReview({
          reviewer_id: uid,
          reviewed_id: reviewedId,
          campaign_id: campaignId || null,
          application_id: applicationId || null,
          rating,
          comment: comment?.trim() || null,
        });
        res.status(201).json(convertKeys(data));
      } catch (err: any) {
        if (err?.code === "ALREADY_EXISTS" || String(err?.message || "").includes("ALREADY_REVIEWED")) {
          return res.status(409).json({ message: "Już oceniłeś tę współpracę" });
        }
        throw err;
      }
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/reviews/user/:userId", async (req, res) => {
    try {
      const data = await storage.listReviewsForUser(req.params.userId);
      res.json(convertKeys(data));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/reviews/can-review/:applicationId", requireAuth, async (req, res) => {
    try {
      const { canReview, alreadyReviewed } = await storage.getReviewEligibility(
        req.params.applicationId,
        req.session.userId!,
      );
      res.json({ canReview, alreadyReviewed });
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

  // ─── STRIPE PAYMENT ROUTES ────────────────────────────────────────────────

  // Webhook musi być PRZED express.json() więc rejestrujemy go tutaj z raw body
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
    if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
      return res.status(503).json({ message: "Stripe nie skonfigurowany" });
    }
    const sig = req.headers["stripe-signature"] as string;
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err: any) {
      return res.status(400).json({ message: `Webhook error: ${err.message}` });
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const campaignId = session.metadata?.campaign_id;
      const premiumColor = session.metadata?.premium_color || "#FF1493";
      if (campaignId) {
        await storage.setCampaignPremium(campaignId, premiumColor);
      }
    }
    res.json({ received: true });
  });

  // Stwórz sesję Stripe Checkout
  app.post("/api/stripe/create-checkout", requireAuth, async (req, res) => {
    if (!stripe) {
      // TRYB TESTOWY bez Stripe — od razu aktywuj premium
      const { campaignId, premiumColor } = req.body;
      if (!campaignId) return res.status(400).json({ message: "Brak campaignId" });
      const campaign = await storage.getCampaign(campaignId);
      if (!campaign || campaign.brand_id !== req.session.userId) {
        return res.status(403).json({ message: "Brak dostępu" });
      }
      await storage.setCampaignPremium(campaignId, premiumColor || "#FF1493");
      return res.json({ url: null, activated: true });
    }

    const { campaignId, premiumColor } = req.body;
    if (!campaignId) return res.status(400).json({ message: "Brak campaignId" });

    const campaign = await storage.getCampaign(campaignId);
    if (!campaign || campaign.brand_id !== req.session.userId) {
      return res.status(403).json({ message: "Brak dostępu" });
    }

    const appUrl = process.env.APP_URL || "http://localhost:5001";
    const productData: Stripe.Checkout.SessionCreateParams.LineItem.PriceData.ProductData = {
      name: "Fame4Help Premium",
      description: `Wyróżnienie ogłoszenia "${campaign.title}" przez 30 dni`,
    };
    if (process.env.STRIPE_CHECKOUT_LOGO_URL) {
      productData.images = [process.env.STRIPE_CHECKOUT_LOGO_URL];
    }
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [{
        price_data: {
          currency: "pln",
          product_data: productData,
          unit_amount: 4900, // 49.00 zł w groszach
        },
        quantity: 1,
      }],
      mode: "payment",
      metadata: { campaign_id: campaignId, premium_color: premiumColor || "#FF1493" },
      success_url: `${appUrl}/campaign/${campaignId}?premium_success=1`,
      cancel_url: `${appUrl}/campaign/${campaignId}?premium_cancelled=1`,
      locale: "pl",
    });

    res.json({ url: checkoutSession.url, activated: false });
  });

  return httpServer;
}