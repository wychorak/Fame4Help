import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerSchema, loginSchema, insertMessageSchema, updateProfileSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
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
      resave: false,
      saveUninitialized: false,
      cookie: { maxAge: 30 * 24 * 60 * 60 * 1000, httpOnly: true, secure: false },
    })
  );

  // ============ AUTH ============
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });

      const { email, password, name, role } = parsed.data;
      const existing = await storage.getUserByEmail(email);
      if (existing) return res.status(409).json({ message: "Email already in use" });

      const hashed = await bcrypt.hash(password, 10);
      const username = email.split("@")[0] + Math.floor(Math.random() * 1000);
      const user = await storage.createUser({ email, password: hashed, name, username, role });

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.status(201).json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });

      const user = await storage.getUserByEmail(parsed.data.email);
      if (!user) return res.status(401).json({ message: "Invalid credentials" });

      const valid = await bcrypt.compare(parsed.data.password, user.password);
      if (!valid) return res.status(401).json({ message: "Invalid credentials" });

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json(convertKeys(safeUser));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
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
      return { ...c, brand };
    })));
  });

  app.get("/api/campaigns/brand/me", requireAuth, async (req, res) => {
    const result = await storage.getCampaignsByBrand(req.session.userId!);
    res.json(convertKeys(result));
  });

  app.get("/api/campaigns/user/:userId", async (req, res) => {
    const result = await storage.getCampaignsByBrand(req.params.userId);
    res.json(convertKeys(result));
  });

  app.get("/api/campaigns/:id", async (req, res) => {
    const campaign = await storage.getCampaign(req.params.id);
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    res.json(convertKeys(campaign));
  });

  app.post("/api/campaigns", requireAuth, async (req, res) => {
    try {
      const { title, description, categories, requirements, compensationType, compensationValue, compensationDescription, image } = req.body;
      if (!title || !description || !compensationType) {
        return res.status(400).json({ message: "Title, description and compensation type are required" });
      }
      const campaign = await storage.createCampaign({
        brand_id: req.session.userId,
        title,
        description,
        categories: categories || [],
        requirements: requirements || [],
        compensation_type: compensationType,
        compensation_value: compensationValue || null,
        compensation_description: compensationDescription || null,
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
      const app = await storage.createApplication({ campaignId, influencerId: req.session.userId! });

      if (message && message.trim()) {
        const campaign = await storage.getCampaign(campaignId);
        if (campaign) {
          await storage.createMessage({
            senderId: req.session.userId!,
            receiverId: campaign.brand_id,
            text: message.trim(),
          });
        }
      }

      res.status(201).json(convertKeys(app));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/applications/campaign/:campaignId", requireAuth, async (req, res) => {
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

      // Auto-send system message to influencer
      const campaign = await storage.getCampaign(app.campaign_id);
      if (campaign) {
        const title = campaign.title;
        const text = status === "accepted" 
          ? `🎉 Gratulacje! Twoje zgłoszenie do kampanii '${title}' zostało zaakceptowane! Możesz teraz rozpocząć współpracę.`
          : `Niestety, Twoje zgłoszenie do kampanii '${title}' zostało odrzucone. Nie zrażaj się i próbuj dalej!`;

        await storage.createMessage({
          senderId: req.session.userId!,
          receiverId: app.influencer_id,
          text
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
    res.json(convertKeys(convos.map((c: any) => {
      const { password: _, ...user } = c.user;
      return { ...c, user };
    })));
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

  // ============ SUPPORT / REPORT ============
  app.post("/api/support/report", requireAuth, async (req, res) => {
    try {
      const { type, reason, message, reportedUserId, reportedUserName, image, imageName } = req.body;
      if (!message || !message.trim()) {
        return res.status(400).json({ message: "Message is required" });
      }

      const sender = await storage.getUser(req.session.userId!);
      const senderName = sender?.name || "Nieznany";
      const senderEmail = sender?.email || "Brak";

      const nodemailer = require("nodemailer");
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "fame4helpsupport@gmail.com",
          pass: process.env.GMAIL_APP_PASSWORD,
        },
      });

      const subjectMap: Record<string, string> = {
        user: `[Zgłoszenie użytkownika] ${reportedUserName || "Nieznany"}`,
        help: `[Pomoc] od ${senderName}`,
        general: `[Zgłoszenie] od ${senderName}`,
      };

      let htmlBody = `
        <div style="font-family: sans-serif; max-width: 600px;">
          <h2 style="color: #333;">${subjectMap[type] || subjectMap.general}</h2>
          <table style="border-collapse: collapse; width: 100%; margin-bottom: 16px;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold; width: 140px;">Nadawca:</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${senderName} (${senderEmail})</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">ID nadawcy:</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${req.session.userId}</td></tr>
            ${reportedUserName ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Zgłoszony użytkownik:</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${reportedUserName}</td></tr>` : ""}
            ${reportedUserId ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">ID zgłoszonego:</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${reportedUserId}</td></tr>` : ""}
            ${reason ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Powód:</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${reason}</td></tr>` : ""}
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Typ:</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${type}</td></tr>
          </table>
          <div style="background: #f9f9f9; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
            <h3 style="margin: 0 0 8px; color: #555;">Wiadomość:</h3>
            <p style="white-space: pre-wrap; margin: 0; color: #333;">${message.trim()}</p>
          </div>
          ${image ? '<p style="color: #888; font-size: 12px;">📎 Zdjęcie w załączniku</p>' : ""}
        </div>
      `;

      const mailOptions: any = {
        from: '"Fame4Help Support" <fame4helpsupport@gmail.com>',
        to: "fame4helpsupport@gmail.com",
        subject: subjectMap[type] || subjectMap.general,
        html: htmlBody,
      };

      if (image && imageName) {
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        mailOptions.attachments = [{
          filename: imageName,
          content: base64Data,
          encoding: "base64",
        }];
      }

      await transporter.sendMail(mailOptions);
      res.json({ ok: true });
    } catch (err: any) {
      console.error("Email send error:", err.message);
      res.status(500).json({ message: "Nie udało się wysłać zgłoszenia. Spróbuj ponownie." });
    }
  });

  return httpServer;
}