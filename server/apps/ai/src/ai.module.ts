import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { ChatModule } from './chat/chat.module.js';
import { PromptModule } from './prompt/prompt.module.js';
import { SharedModule } from "@libs/shared"

@Module({
  imports: [ChatModule, PromptModule, SharedModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
