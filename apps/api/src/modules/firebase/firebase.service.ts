import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as admin from "firebase-admin";

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private readonly app?: admin.app.App;

  constructor(config: ConfigService) {
    const projectId = config.get<string>("FIREBASE_PROJECT_ID");
    const clientEmail = config.get<string>("FIREBASE_CLIENT_EMAIL");
    const privateKey = config.get<string>("FIREBASE_PRIVATE_KEY")?.replace(/\\n/g, "\n");

    if (projectId && clientEmail && privateKey && !admin.apps.length) {
      this.app = admin.initializeApp({
        credential: admin.credential.cert({ projectId, clientEmail, privateKey })
      });
    } else {
      this.logger.warn("Firebase Admin is not configured. Push notifications are disabled locally.");
    }
  }

  async sendPush(token: string, title: string, body: string, data: Record<string, string> = {}) {
    if (!this.app) return { skipped: true };
    return admin.messaging().send({ token, notification: { title, body }, data });
  }

  async verifyAppCheck(token?: string) {
    if (!this.app || !token) return { valid: false };
    return admin.appCheck().verifyToken(token);
  }
}
