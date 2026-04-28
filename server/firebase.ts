import { initializeApp, getApps, applicationDefault, cert, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

function initApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

  if (projectId && clientEmail && privateKey) {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      ...(storageBucket ? { storageBucket } : {}),
    });
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return initializeApp({
      credential: applicationDefault(),
      ...(storageBucket ? { storageBucket } : {}),
    });
  }
  throw new Error(
    "Firebase Admin is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or GOOGLE_APPLICATION_CREDENTIALS), and FIREBASE_STORAGE_BUCKET for uploads.",
  );
}

const app = initApp();

function resolveStorageBucketName(): string {
  return (
    process.env.FIREBASE_STORAGE_BUCKET ||
    (app.options.storageBucket as string | undefined) ||
    `${app.options.projectId}.appspot.com`
  );
}

export function getStorageBucketCandidates(): string[] {
  const configured = process.env.FIREBASE_STORAGE_BUCKET?.trim();
  const optionBucket = (app.options.storageBucket as string | undefined)?.trim();
  const projectId = app.options.projectId?.trim();

  const candidates = [
    configured,
    optionBucket,
    projectId ? `${projectId}.appspot.com` : undefined,
    projectId ? `${projectId}.firebasestorage.app` : undefined,
  ].filter((value): value is string => Boolean(value));

  return Array.from(new Set(candidates));
}

export const db = getFirestore(app);
export const bucket = (bucketName?: string) =>
  getStorage(app).bucket(bucketName || resolveStorageBucketName());
