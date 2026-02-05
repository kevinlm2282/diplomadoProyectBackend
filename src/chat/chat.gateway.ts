import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

interface JoinRoomDto {
  conversationId: string;
  userId: string;
  userType: 'supplier' | 'client';
}

interface SendMessageDto {
  conversationId: string;
  senderId: string;
  senderType: 'supplier' | 'client';
  content: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets: Map<string, string> = new Map(); // userId -> socketId

  constructor(private readonly chatService: ChatService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Remover del mapa de usuarios conectados
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId);
        break;
      }
    }
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() data: JoinRoomDto,
    @ConnectedSocket() client: Socket,
  ) {
    const { conversationId, userId, userType } = data;

    // Guardar el socket del usuario
    this.userSockets.set(userId, client.id);

    // Unirse a la sala de la conversación
    client.join(conversationId);

    console.log(`User ${userId} (${userType}) joined room ${conversationId}`);

    // Cargar mensajes anteriores
    const messages = await this.chatService.getMessages(conversationId);

    return { event: 'previousMessages', data: messages };
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody() data: SendMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    const { conversationId, senderId, senderType, content } = data;

    // Guardar el mensaje en la base de datos
    const message = await this.chatService.createMessage({
      conversationId,
      senderId,
      senderType,
      content,
    });

    // Emitir el mensaje a todos en la sala
    this.server.to(conversationId).emit('newMessage', message);

    return { event: 'messageSent', data: message };
  }

  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @MessageBody() data: { conversationId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { conversationId, userId } = data;

    await this.chatService.markMessagesAsRead(conversationId, userId);

    // Notificar a la otra persona que los mensajes fueron leídos
    this.server.to(conversationId).emit('messagesRead', {
      conversationId,
      userId,
    });

    return { event: 'markedAsRead', data: { success: true } };
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { conversationId: string; userId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    // Emitir a todos en la sala excepto al remitente
    client.to(data.conversationId).emit('userTyping', {
      userId: data.userId,
      isTyping: data.isTyping,
    });
  }
}
