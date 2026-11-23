import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { ChatModule } from './chat/chat.module.js';
import { PromptModule } from './prompt/prompt.module.js';
import { SharedModule } from "@libs/shared"
import { DigestModule } from './digest/digest.module.js';

@Module({
  imports: [ChatModule, PromptModule, SharedModule, DigestModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
