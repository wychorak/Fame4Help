import { UseGuards } from "@nestjs/common";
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
  userId: string;
};

@WebSocketGateway({
  cors: { origin: "*" },
  namespace: "messaging"
})
export class MessagingGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly messaging: MessagingService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId as string | undefined;
    if (userId) client.join(`user:${userId}`);
  }

  @SubscribeMessage("message.send")
  async send(@ConnectedSocket() client: Socket, @MessageBody() payload: SocketPayload) {
    const userId = payload.userId || (client.handshake.auth.userId as string);
    const dto: { body?: string; imageUrl?: string } = {};
    if (payload.body) dto.body = payload.body;
    if (payload.imageUrl) dto.imageUrl = payload.imageUrl;
    const message = await this.messaging.send(payload.conversationId, userId, dto);
    this.server.to(payload.conversationId).emit("message.created", message);
    return message;
  }

  @SubscribeMessage("message.read")
  async read(@MessageBody() payload: { conversationId: string; userId: string }) {
    const receipt = await this.messaging.markRead(payload.conversationId, payload.userId);
    this.server.to(payload.conversationId).emit("message.read", receipt);
    return receipt;
  }

  @SubscribeMessage("typing.start")
  typingStart(@MessageBody() payload: { conversationId: string; userId: string }) {
    this.server.to(payload.conversationId).emit("typing.start", payload);
  }

  @SubscribeMessage("typing.stop")
  typingStop(@MessageBody() payload: { conversationId: string; userId: string }) {
    this.server.to(payload.conversationId).emit("typing.stop", payload);
  }
}
