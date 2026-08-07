import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAppCheck } from "firebase-admin/app-check";
import { getMessaging } from "firebase-admin/messaging";

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private readonly app?: App;

  constructor(config: ConfigService) {
    const projectId = config.get<string>("FIREBASE_PROJECT_ID");
    const clientEmail = config.get<string>("FIREBASE_CLIENT_EMAIL");
    const privateKey = config.get<string>("FIREBASE_PRIVATE_KEY")?.replace(/\\n/g, "\n");

    if (projectId && clientEmail && privateKey && getApps().length === 0) {
      this.app = initializeApp({
        credential: cert({ projectId, clientEmail, privateKey })
      });
    } else {
      this.logger.warn("Firebase Admin is not configured. Push notifications are disabled locally.");
    }
  }

  async sendPush(token: string, title: string, body: string, data: Record<string, string> = {}) {
    if (!this.app) return { skipped: true };
    return getMessaging(this.app).send({ token, notification: { title, body }, data });
  }

  async verifyAppCheck(token?: string) {
    if (!this.app || !token) return { valid: false };
    return getAppCheck(this.app).verifyToken(token);
  }
}
