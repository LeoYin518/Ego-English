import { Module } from '@nestjs/common';
import { DigestService } from './digest.service.js';
import { BullModule } from '@nestjs/bullmq';
import { digestQueueName } from './digest.queue.js';
import { DigestProcessor } from './digest.processor.js';

@Module({
  providers: [DigestService, DigestProcessor],
  imports: [
    BullModule.registerQueue({
      name: digestQueueName.name // 注册的消息队列的名称
    })
  ]
})
export class DigestModule { }
