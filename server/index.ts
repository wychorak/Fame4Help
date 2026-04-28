import "dotenv/config";
import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { storage } from "./storage";

const app = express();
const httpServer = createServer(app);
app.set("trust proxy", 1);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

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
    throw new Error(
      `Missing required production env variables: ${missing.join(", ")}`,
    );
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
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  res.set("ETag", `"${Date.now()}"`);
  next();
});

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

function summarizeResponseForLogs(body: unknown): string {
  if (body == null) return "";
  if (Array.isArray(body)) return `array(length=${body.length})`;
  if (typeof body !== "object") return String(body);

  const record = body as Record<string, unknown>;
  const keys = Object.keys(record);
  if (typeof record.message === "string") {
    return `message="${record.message}"`;
  }
  return `object(keys=${keys.join(",")})`;
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${summarizeResponseForLogs(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  validateProductionEnv();
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
    },
    () => {
      log(`serving on port ${port}`);

      storage.cleanupDuplicateFavorites().catch(err => {
        console.error("Cleanup duplicates error:", err);
      });
      storage.deleteExpiredCampaigns().then(count => {
        if (count > 0) log(`Usunięto ${count} wygasłych ogłoszeń`);
      });
      setInterval(() => {
        storage.deleteExpiredCampaigns().then(count => {
          if (count > 0) log(`Usunięto ${count} wygasłych ogłoszeń`);
        });
      }, 60 * 60 * 1000);
    },
  );
})();
