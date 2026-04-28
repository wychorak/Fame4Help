import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { registerRoutes } from "../server/routes";

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

const app = express();
const httpServer = createServer(app);
app.set("trust proxy", 1);

function parseOrigins(): string[] {
  const raw = process.env.CLIENT_ORIGINS || process.env.CLIENT_ORIGIN || "http://localhost:5001";
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

function validateProductionEnv() {
  if (process.env.NODE_ENV !== "production") return;

  const requiredVars = [
    "SESSION_SECRET",
    "APP_URL",
    "CLIENT_ORIGIN",
    "FIREBASE_PROJECT_ID",
    "FIREBASE_STORAGE_BUCKET",
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
  ];

  const missing = requiredVars.filter((name) => {
    const value = process.env[name];
    return !value || !value.trim();
  });

  if (missing.length > 0) {
    throw new Error(`Missing required production env variables: ${missing.join(", ")}`);
  }

  const hasInlineFirebaseCreds = Boolean(
    process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_PRIVATE_KEY?.trim(),
  );
  const hasGoogleCredsFile = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim());

  if (!hasInlineFirebaseCreds && !hasGoogleCredsFile) {
    throw new Error(
      "Missing Firebase Admin credentials for production. Set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY, or GOOGLE_APPLICATION_CREDENTIALS.",
    );
  }
}

function isDevLanOrigin(origin: string): boolean {
  if (process.env.NODE_ENV !== "development") return false;
  return /^http:\/\/(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}):\d+$/.test(
    origin,
  );
}

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const allowedList = parseOrigins();
  const requestOrigin = req.headers.origin as string | undefined;
  let allow = allowedList[0] || "http://localhost:5001";

  if (requestOrigin) {
    if (allowedList.includes(requestOrigin)) {
      allow = requestOrigin;
    } else if (isDevLanOrigin(requestOrigin)) {
      allow = requestOrigin;
    }
  }

  res.set("Access-Control-Allow-Origin", allow);
  res.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.set("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  res.set("ETag", `"${Date.now()}"`);
  next();
});

let initialized: Promise<void> | null = null;

async function initOnce() {
  if (!initialized) {
    initialized = (async () => {
      validateProductionEnv();
      await registerRoutes(httpServer, app);

      app.use((err: any, _req: any, res: any, next: any) => {
        const status = err.status || err.statusCode || 500;
        const message = err.message || "Internal Server Error";
        console.error("Internal Server Error:", err);
        if (res.headersSent) return next(err);
        return res.status(status).json({ message });
      });
    })();
  }

  return initialized;
}

export default async function handler(req: any, res: any) {
  await initOnce();
  return app(req, res);
}
