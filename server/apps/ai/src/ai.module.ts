import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { ChatModule } from './chat/chat.module.js';

@Module({
  imports: [ChatModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
