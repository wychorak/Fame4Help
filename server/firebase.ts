import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { initializeApp, getApps, applicationDefault, cert, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

export function isFirebaseAdminConfigured(): boolean {
  try {
    initApp();
    return true;
  } catch {
    return false;
  }
}

function defaultBucketForProject(pid: string): string {
  return `${pid}.appspot.com`;
}

/** Maps Firebase/GCP downloaded JSON to firebase-admin ServiceAccount shape */
function serviceAccountFromDownloadJson(raw: Record<string, unknown>): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} {
  const projectId = String(raw.project_id ?? raw.projectId ?? "");
  const clientEmail = String(raw.client_email ?? raw.clientEmail ?? "");
  const privateKey = String(raw.private_key ?? raw.privateKey ?? "").replace(/\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Invalid service account JSON: need project_id, client_email, private_key");
  }
  return { projectId, clientEmail, privateKey };
}

function initApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const storageBucketEnv = process.env.FIREBASE_STORAGE_BUCKET;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (projectId && clientEmail && privateKey) {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      ...(storageBucketEnv ? { storageBucket: storageBucketEnv } : {}),
    });
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return initializeApp({
      credential: applicationDefault(),
      ...(storageBucketEnv ? { storageBucket: storageBucketEnv } : {}),
    });
  }

  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inline?.trim()) {
    const raw = JSON.parse(inline) as Record<string, unknown>;
    const cred = serviceAccountFromDownloadJson(raw);
    return initializeApp({
      credential: cert(cred),
      storageBucket: storageBucketEnv || defaultBucketForProject(cred.projectId),
    });
  }

  const pathEnv = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (pathEnv && existsSync(pathEnv)) {
    const raw = JSON.parse(readFileSync(pathEnv, "utf8")) as Record<string, unknown>;
    const cred = serviceAccountFromDownloadJson(raw);
    return initializeApp({
      credential: cert(cred),
      storageBucket: storageBucketEnv || defaultBucketForProject(cred.projectId),
    });
  }

  const localPath = join(process.cwd(), "fame4help-firebase-adminsdk.json");
  if (existsSync(localPath)) {
    const raw = JSON.parse(readFileSync(localPath, "utf8")) as Record<string, unknown>;
    const cred = serviceAccountFromDownloadJson(raw);
    return initializeApp({
      credential: cert(cred),
      storageBucket: storageBucketEnv || defaultBucketForProject(cred.projectId),
    });
  }

  throw new Error(
    "Firebase Admin is not configured. To use real Firestore/Storage data, add credentials:\n" +
      "• Download a service account JSON (Project settings → Service accounts → Generate new private key).\n" +
      "• Set GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/key.json, or\n" +
      "• Set FIREBASE_SERVICE_ACCOUNT_PATH=./path/to/key.json, or\n" +
      "• Save the file as fame4help-firebase-adminsdk.json in the project root, or\n" +
      "• Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY (private key with \\n for newlines).\n" +
      "Also set FIREBASE_STORAGE_BUCKET=fame4help.firebasestorage.app if that is your bucket (see Firebase Console → Storage).",
  );
}

const app = initApp();

export const db = getFirestore(app);

export function bucket() {
  const opts = app.options as { projectId?: string; storageBucket?: string };
  const projectId = opts.projectId || process.env.FIREBASE_PROJECT_ID || "fame4help";
  const name =
    process.env.FIREBASE_STORAGE_BUCKET ||
    opts.storageBucket ||
    defaultBucketForProject(projectId);
  return getStorage(app).bucket(name);
}
