// import { Injectable, NotFoundException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, Not } from 'typeorm';
// import { Conversation } from './entities/conversation.entity';
// import { Message } from './entities/message.entity';

// @Injectable()
// export class ChatService {
//   constructor(
//     @InjectRepository(Conversation)
//     private conversationRepository: Repository<Conversation>,
//     @InjectRepository(Message)
//     private messageRepository: Repository<Message>,
//   ) {}

//   // Crear o obtener una conversación existente
//   async getOrCreateConversation(
//     supplierId: string,
//     clientId: string,
//   ): Promise<Conversation> {
//     let conversation = await this.conversationRepository.findOne({
//       where: {
//         supplierId,
//         clientId,
//       },
//     });

//     if (!conversation) {
//       conversation = this.conversationRepository.create({
//         supplierId,
//         clientId,
//       });
//       await this.conversationRepository.save(conversation);
//     }

//     return conversation;
//   }

//   // Obtener todas las conversaciones de un usuario
//   async getUserConversations(
//     userId: string,
//     userType: 'supplier' | 'client',
//   ): Promise<Conversation[]> {
//     const where = userType === 'supplier' 
//       ? { supplierId: userId }
//       : { clientId: userId };

//     return this.conversationRepository.find({
//       where,
//       order: { lastMessageAt: 'DESC' },
//     });
//   }

//   // Obtener mensajes de una conversación
//   async getMessages(conversationId: string): Promise<Message[]> {
//     return this.messageRepository.find({
//       where: { conversationId },
//       order: { createdAt: 'ASC' },
//     });
//   }

//   // Crear un nuevo mensaje
//   async createMessage(data: {
//     conversationId: string;
//     senderId: string;
//     senderType: 'supplier' | 'client';
//     content: string;
//   }): Promise<Message> {
//     const message = this.messageRepository.create(data);
//     await this.messageRepository.save(message);

//     // Actualizar la última actividad de la conversación
//     await this.conversationRepository.update(
//       { id: data.conversationId },
//       {
//         lastMessage: data.content,
//         lastMessageAt: new Date(),
//       },
//     );

//     return message;
//   }

//   // Marcar mensajes como leídos
//   async markMessagesAsRead(
//     conversationId: string,
//     currentUserId: string,
//   ): Promise<void> {
//     await this.messageRepository.update(
//       {
//         conversationId,
//         senderId: Not(currentUserId),
//         isRead: false,
//       },
//       { isRead: true },
//     );
//   }

//   // Obtener mensajes no leídos
//   async getUnreadCount(
//     conversationId: string,
//     userId: string,
//   ): Promise<number> {
//     return this.messageRepository.count({
//       where: {
//         conversationId,
//         senderId: Not(userId),
//         isRead: false,
//       },
//     });
//   }
// }

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';
import { UserService } from 'src/user/user.service';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,

    private readonly userService:UserService
  ) {}

  // Crear o obtener una conversación existente
  async getOrCreateConversation(
    supplierId: string,
    clientId: string,
  ): Promise<Conversation> {
    let conversation = await this.conversationRepository.findOne({
      where: {
        supplierId,
        clientId,
      },
    });

    if (!conversation) {
      conversation = this.conversationRepository.create({
        supplierId,
        clientId,
      });
      await this.conversationRepository.save(conversation);
    }

    return conversation;
  }

  // Obtener todas las conversaciones de un usuario
async getUserConversations(
  userId: string,
  userType: 'supplier' | 'client',
): Promise<any[]> {
  const where =
    userType === 'supplier'
      ? { supplierId: userId }
      : { clientId: userId };

  const conversations:any = await this.conversationRepository.find({
    where,
    order: { lastMessageAt: 'DESC' },
  });

  return Promise.all(
    conversations.map(async (conversation) => {
      console.log('los usuarios obtenidos son: ', conversation); 
      const user = userType === 'supplier'? conversation.clientId : conversation.supplierId
      const otherUser = await this.userService.findOne(user);

      return {
        ...conversation,
        otherUser,
      };
    }),
  );
}

  // Obtener una conversación específica
  async getConversationById(conversationId: string): Promise<Conversation | null> {
    return this.conversationRepository.findOne({
      where: { id: conversationId },
      relations: ['messages'],
    });
  }

  // Obtener mensajes de una conversación
  async getMessages(conversationId: string): Promise<Message[]> {
    return this.messageRepository.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
    });
  }

  // Crear un nuevo mensaje
  async createMessage(data: {
    conversationId: string;
    senderId: string;
    senderType: 'supplier' | 'client';
    content: string;
  }): Promise<Message> {
    const message = this.messageRepository.create(data);
    await this.messageRepository.save(message);

    // Actualizar la última actividad de la conversación
    await this.conversationRepository.update(
      { id: data.conversationId },
      {
        lastMessage: data.content,
        lastMessageAt: new Date(),
      },
    );

    return message;
  }

  // Marcar mensajes como leídos
  async markMessagesAsRead(
    conversationId: string,
    currentUserId: string,
  ): Promise<void> {
    await this.messageRepository.update(
      {
        conversationId,
        senderId: Not(currentUserId),
        isRead: false,
      },
      { isRead: true },
    );
  }

  // Obtener mensajes no leídos
  async getUnreadCount(
    conversationId: string,
    userId: string,
  ): Promise<number> {
    return this.messageRepository.count({
      where: {
        conversationId,
        senderId: Not(userId),
        isRead: false,
      },
    });
  }

  // Obtener total de mensajes no leídos por usuario
  async getTotalUnreadCountByUser(
    userId: string,
    userType: 'supplier' | 'client',
  ): Promise<number> {
    const conversations = await this.getUserConversations(userId, userType);
    
    let totalUnread = 0;
    for (const conv of conversations) {
      const count = await this.getUnreadCount(conv.id, userId);
      totalUnread += count;
    }
    
    return totalUnread;
  }

  // Validar que un usuario pertenece a una conversación
  async validateUserInConversation(
    conversationId: string,
    userId: string,
  ): Promise<boolean> {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
    });

    if (!conversation) {
      return false;
    }

    return conversation.supplierId === userId || conversation.clientId === userId;
  }
}