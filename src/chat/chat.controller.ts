// import {
//   Controller,
//   Get,
//   Post,
//   Body,
//   Param,
//   Query,
//   UseGuards,
// } from '@nestjs/common';
// import { ChatService } from './chat.service';

// @Controller('chat')
// export class ChatController {
//   constructor(private readonly chatService: ChatService) {}

//   // Iniciar o recuperar una conversación
//   @Post('conversations')
//   async createOrGetConversation(
//     @Body() body: { supplierId: string; clientId: string },
//   ) {
//     const conversation = await this.chatService.getOrCreateConversation(
//       body.supplierId,
//       body.clientId,
//     );
//     return conversation;
//   }

//   // Obtener todas las conversaciones de un usuario
//   @Get('conversations')
//   async getUserConversations(
//     @Query('userId') userId: string,
//     @Query('userType') userType: 'supplier' | 'client',
//   ) {
//     return this.chatService.getUserConversations(userId, userType);
//   }

//   // Obtener mensajes de una conversación
//   @Get('conversations/:conversationId/messages')
//   async getMessages(@Param('conversationId') conversationId: string) {
//     return this.chatService.getMessages(conversationId);
//   }

//   // Obtener cantidad de mensajes no leídos
//   @Get('conversations/:conversationId/unread')
//   async getUnreadCount(
//     @Param('conversationId') conversationId: string,
//     @Query('userId') userId: string,
//   ) {
//     const count = await this.chatService.getUnreadCount(conversationId, userId);
//     return { count };
//   }
// }


// src/chat/chat.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // Iniciar o recuperar una conversación
  @Post('conversations')
  async createOrGetConversation(
    @Body() body: { supplierId: string; clientId: string },
  ) {
    const conversation = await this.chatService.getOrCreateConversation(
      body.supplierId,
      body.clientId,
    );
    
    return {
      success: true,
      statusCode: 200,
      message: 'Operación exitosa',
      data: conversation,
      timestamp: new Date().toISOString(),
    };
  }

  // Obtener todas las conversaciones de un usuario
  @Get('conversations')
  async getUserConversations(
    @Query('userId') userId: string,
    @Query('userType') userType: 'supplier' | 'client',
  ) {
    const conversations = await this.chatService.getUserConversations(userId, userType);
    
    // Agregar contador de no leídos y ID del otro usuario
    const conversationsWithData = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await this.chatService.getUnreadCount(conv.id, userId);
        
        // Determinar el ID del otro usuario según el tipo
        const otherUserId = userType === 'client' ? conv.supplierId : conv.clientId;
        
        return {
          ...conv,
          unreadCount,
          otherUserId, // ID del otro usuario para referencia
        };
      })
    );

    return {
      success: true,
      statusCode: 200,
      message: 'Operación exitosa',
      data: conversationsWithData,
      timestamp: new Date().toISOString(),
    };
  }

  // Obtener una conversación específica
  @Get('conversations/:conversationId')
  async getConversation(@Param('conversationId') conversationId: string) {
    const conversation = await this.chatService.getConversationById(conversationId);
    
    if (!conversation) {
      return {
        success: false,
        statusCode: 404,
        message: 'Conversación no encontrada',
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
    
    return {
      success: true,
      statusCode: 200,
      message: 'Operación exitosa',
      data: conversation,
      timestamp: new Date().toISOString(),
    };
  }

  // Obtener mensajes de una conversación
  @Get('conversations/:conversationId/messages')
  async getMessages(@Param('conversationId') conversationId: string) {
    const messages = await this.chatService.getMessages(conversationId);
    
    return {
      success: true,
      statusCode: 200,
      message: 'Operación exitosa',
      data: messages,
      timestamp: new Date().toISOString(),
    };
  }

  // Marcar mensajes como leídos
  @Post('conversations/:conversationId/read')
  async markAsRead(
    @Param('conversationId') conversationId: string,
    @Body('userId') userId: string,
  ) {
    await this.chatService.markMessagesAsRead(conversationId, userId);
    
    return {
      success: true,
      statusCode: 200,
      message: 'Mensajes marcados como leídos',
      data: null,
      timestamp: new Date().toISOString(),
    };
  }

  // Obtener cantidad de mensajes no leídos en una conversación
  @Get('conversations/:conversationId/unread')
  async getUnreadCount(
    @Param('conversationId') conversationId: string,
    @Query('userId') userId: string,
  ) {
    const count = await this.chatService.getUnreadCount(conversationId, userId);
    
    return {
      success: true,
      statusCode: 200,
      message: 'Operación exitosa',
      data: { count },
      timestamp: new Date().toISOString(),
    };
  }

  // Obtener total de mensajes no leídos del usuario
  @Get('unread/total')
  async getTotalUnread(
    @Query('userId') userId: string,
    @Query('userType') userType: 'supplier' | 'client',
  ) {
    const count = await this.chatService.getTotalUnreadCountByUser(userId, userType);
    
    return {
      success: true,
      statusCode: 200,
      message: 'Operación exitosa',
      data: { count },
      timestamp: new Date().toISOString(),
    };
  }
}
