export const digestQueueName = {
    name: 'DIGEST_QUEUE', // 消息队列的名字
    task: {
        emailDigest: 'EMAIL_DIGEST_TASK', // 发送邮件的任务名称
        everyDayDigest: 'EVERYDAY_DIGEST_TASK' // 每日任务
    }
}