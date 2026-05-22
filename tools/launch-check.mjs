import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const env = loadEnv(path.join(root, ".env"));

const required = [
  "DATABASE_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "PASSWORD_PEPPER",
  "CORS_ORIGINS",
  "EXPO_PUBLIC_API_URL",
  "EAS_PROJECT_ID",
  "APPLE_AUTH_AUDIENCES",
  "APPLE_BUNDLE_ID",
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
  "EXPO_PUBLIC_FIREBASE_API_KEY",
  "EXPO_PUBLIC_FIREBASE_APP_ID",
  "EXPO_PUBLIC_FIREBASE_PROJECT_ID",
  "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "S3_BUCKET",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "S3_PUBLIC_BASE_URL",
  "SUPPORT_EMAIL"
];

const files = [
  "apps/mobile/GoogleService-Info.plist",
  "firebase/firestore.rules",
  "apps/mobile/eas.json",
  "docs/app-store-launch-checklist.md"
];

const missingEnv = required.filter((key) => !env[key] || env[key]?.startsWith("replace-with"));
const missingFiles = files.filter((file) => !fs.existsSync(path.join(root, file)));

if (missingEnv.length || missingFiles.length) {
  console.log("Fame4Help launch check failed.");
  if (missingEnv.length) console.log(`Missing env: ${missingEnv.join(", ")}`);
  if (missingFiles.length) console.log(`Missing files: ${missingFiles.join(", ")}`);
  process.exit(1);
}

console.log("Fame4Help launch check passed.");

function loadEnv(file) {
  if (!fs.existsSync(file)) return {};
  return fs.readFileSync(file, "utf8").split(/\r?\n/).reduce((acc, line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return acc;
    const index = trimmed.indexOf("=");
    if (index === -1) return acc;
    acc[trimmed.slice(0, index)] = trimmed.slice(index + 1);
    return acc;
  }, {});
}
