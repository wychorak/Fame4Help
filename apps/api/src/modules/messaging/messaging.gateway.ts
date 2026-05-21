import { UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { MessagingService } from "./messaging.service";

type SocketPayload = {
  conversationId: string;
  body?: string;
  imageUrl?: string;
};

@WebSocketGateway({
  cors: { origin: process.env.CORS_ORIGINS?.split(",") ?? ["http://localhost:3001"] },
  namespace: "messaging"
})
export class MessagingGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly messaging: MessagingService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async handleConnection(client: Socket) {
    try {
      const user = await this.verifySocketUser(client);
      client.data.user = user;
      client.join(`user:${user.sub}`);
    } catch {
      client.disconnect(true);
    }
  }

  @SubscribeMessage("conversation.join")
  async joinConversation(@ConnectedSocket() client: Socket, @MessageBody() payload: { conversationId: string }) {
    const user = this.getSocketUser(client);
    const allowed = await this.messaging.isParticipant(payload.conversationId, user.sub);
    if (!allowed) throw new UnauthorizedException("Not a conversation participant.");
    await client.join(payload.conversationId);
    return { ok: true };
  }

  @SubscribeMessage("message.send")
  async send(@ConnectedSocket() client: Socket, @MessageBody() payload: SocketPayload) {
    const user = this.getSocketUser(client);
    const dto: { body?: string; imageUrl?: string } = {};
    if (payload.body) dto.body = payload.body;
    if (payload.imageUrl) dto.imageUrl = payload.imageUrl;
    const message = await this.messaging.send(payload.conversationId, user.sub, dto);
    this.server.to(payload.conversationId).emit("message.created", message);
    return message;
  }

  @SubscribeMessage("message.read")
  async read(@ConnectedSocket() client: Socket, @MessageBody() payload: { conversationId: string }) {
    const user = this.getSocketUser(client);
    const receipt = await this.messaging.markRead(payload.conversationId, user.sub);
    this.server.to(payload.conversationId).emit("message.read", receipt);
    return receipt;
  }

  @SubscribeMessage("typing.start")
  typingStart(@ConnectedSocket() client: Socket, @MessageBody() payload: { conversationId: string }) {
    const user = this.getSocketUser(client);
    this.server.to(payload.conversationId).emit("typing.start", { ...payload, userId: user.sub });
  }

  @SubscribeMessage("typing.stop")
  typingStop(@ConnectedSocket() client: Socket, @MessageBody() payload: { conversationId: string }) {
    const user = this.getSocketUser(client);
    this.server.to(payload.conversationId).emit("typing.stop", { ...payload, userId: user.sub });
  }

  private async verifySocketUser(client: Socket) {
    const token = this.extractToken(client);
    if (!token) throw new UnauthorizedException("Missing socket token.");
    return this.jwt.verifyAsync<{ sub: string; email: string; accountType: string }>(token, {
      secret: this.config.get<string>("JWT_ACCESS_SECRET") ?? "dev-access-secret"
    });
  }

  private extractToken(client: Socket) {
    const authToken = client.handshake.auth.token;
    if (typeof authToken === "string" && authToken.length > 0) return authToken;

    const header = client.handshake.headers.authorization;
    if (typeof header === "string" && header.startsWith("Bearer ")) return header.slice("Bearer ".length);
    return undefined;
  }

  private getSocketUser(client: Socket) {
    const user = client.data.user as { sub: string; email: string; accountType: string } | undefined;
    if (!user) throw new UnauthorizedException("Socket is not authenticated.");
    return user;
  }
}
