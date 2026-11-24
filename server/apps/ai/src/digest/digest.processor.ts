import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { digestQueueName } from './digest.queue.js';
import { DigestService } from './digest.service.js';
import { EmailService } from '@libs/shared';
import { Job } from 'bullmq';

@Processor(digestQueueName.name)
export class DigestProcessor extends WorkerHost {
    constructor(
        private readonly digestService: DigestService,
        private readonly emailService: EmailService
    ) {
        super();
    }

    async process(job: Job, token?: string): Promise<any> {
        if (job.name === digestQueueName.task.emailDigest) {
            const { text, email } = job.data;
            await this.emailService.sendEmail(email, '每日单词记忆报告', text);
            console.log('邮件发送成功');
            // const { userId } = job.data;
            // console.log('消费成功', userId)
        }

        if (job.name === digestQueueName.task.everyDayDigest) {
            await this.digestService.handleEmailDigest();  // 建议加上 await
            console.log('每天任务消费成功');
        }
    }

}