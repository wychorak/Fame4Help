import { z } from "zod";

const baseSchema = z.object({
  NODE_ENV: z.string().default("development"),
  APP_ENV: z.enum(["local", "development", "staging", "production"]).default("local"),
  PORT: z.coerce.number().int().positive().optional(),
  API_PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  PASSWORD_PEPPER: z.string().min(24),
  CORS_ORIGINS: z.string().min(1),
  SUPPORT_EMAIL: z.string().email().default("fame4helpsupport@gmail.com")
});

const productionSchema = baseSchema.extend({
  PUBLIC_WEB_URL: z.string().url(),
  PUBLIC_API_URL: z.string().url(),
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_CLIENT_EMAIL: z.string().email(),
  FIREBASE_PRIVATE_KEY: z.string().min(1),
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_PUBLIC_BASE_URL: z.string().url(),
  APPLE_AUTH_AUDIENCES: z.string().min(1),
  APPLE_BUNDLE_ID: z.string().min(1)
});

export function validateEnv(config: Record<string, unknown>) {
  const appEnv = config.APP_ENV === "production" ? "production" : config.APP_ENV;
  const schema = appEnv === "production" ? productionSchema : baseSchema;
  const parsed = schema.safeParse(config);

  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return parsed.data;
}
