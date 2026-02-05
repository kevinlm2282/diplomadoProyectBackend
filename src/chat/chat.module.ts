// import { Module } from '@nestjs/common';
// import { ChatService } from './chat.service';
// import { ChatGateway } from './chat.gateway';
// import { TypeOrmModule } from '@nestjs/typeorm';
// import { Conversation } from './entities/conversation.entity';
// import { Message } from './entities/message.entity';
// import { ChatController } from './chat.controller';

// @Module({
//   imports: [TypeOrmModule.forFeature([Conversation, Message])],
//   controllers: [ChatController],
//   providers: [ChatGateway, ChatService],
//   exports: [ChatService],
// })
// export class ChatModule {}
// src/chat/chat.module.ts

// src/chat/chat.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';
import { UserModule } from 'src/user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Conversation, 
      Message,
    ]),
    UserModule
  ],
  controllers: [ChatController],
  providers: [ChatGateway, ChatService],
  exports: [ChatService],
})
export class ChatModule {}
