import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '@libs/shared';
import dayjs from 'dayjs';
import { createAgent } from 'langchain'
import { createDeepSeek } from '../llm/llm.config.js'
import { tool } from '@langchain/core/tools' // 引入langchain的工具
import { marked } from 'marked'

@Injectable()
export class DigestService implements OnModuleInit {
    constructor(private readonly prisma: PrismaService) { }

    async onModuleInit() {
        //1.筛选高质量用户(打开定时任务 + 定时任务有时间 + 今天学过的单词 + 邮箱不为空)
        const userIds = await this.prisma.user.findMany({
            where: {
                isTimingTask: true, //开启了定时任务
                timingTaskTime: { not: '' }, //定时任务时间不为空
                email: { not: null }, //邮箱不为空
                wordBookRecords: {
                    // 只能用这三个，不能用 where
                    // some  至少有一个
                    // every 全部满足
                    // none  一个都不满足
                    //createdAt创建时间00:00:00 - 明天的00:00:00
                    some: {
                        createdAt: {
                            gte: dayjs().startOf('day').toDate(), //>=今天00:00:00
                            lte: dayjs().add(1, 'day').startOf('day').toDate() //<=明天00:00:00
                        }
                    }
                }
            },
            select: {
                id: true,
            }
        })
        for (const user of userIds) {
            const agent = createAgent({
                model: createDeepSeek(),
                tools: [this.queryTool()],
                systemPrompt: '你是一个单词记忆助手，根据用户信息和单词记录，生成单词记忆报告',
            })
            // const result = await agent.invoke({
            //     messages: [{ role: 'user', content: `查询用户信息,并且根据用户id关联单词记录表，查询出用户今天的单词记录,用户id: ${user.id}，过滤掉敏感信息` }]
            // })
            // const content = result.messages.at(-1)?.content // 取messages这个数组中的最后一个
            // if (content) {
            //     const html = await marked.parse(content as string)
            //     console.log(html)
            // }
        }
    }

    //普通的大模型他只能输出文字，他没有办法进行比如查看代码 查看图片 或者是连接数据库
    //也就是说大模型会根据我们的 tool 里面的描述会自动选择要不要调用这个工具
    private queryTool() {
        return tool(async ({ userId }: { userId: string }) => {
            const user = await this.prisma.user.findFirst({
                where: {
                    id: userId,
                },
                select: {
                    email: true, //邮箱
                    name: true, //用户名
                    wordNumber: true, //单词数量
                    //查询今天的单词记录
                    wordBookRecords: {
                        where: {
                            createdAt: {
                                //今天00:00:00 - 明天00:00:00
                                gte: dayjs().startOf('day').toDate(),
                                lte: dayjs().add(1, 'day').startOf('day').toDate()
                            }
                        },
                        select: {
                            //找到那个表
                            word: {
                                select: {
                                    //找到那个单词
                                    word: true,
                                }
                            }
                        }
                    }
                }
            })
            return user
        }, {
            name: 'queryTool', // 名字一定要语义化 唯一不能重复
            description: '根据用户id查询用户学习的单词记录', // langchain 会通过desc 和 name 选择要不要调用这个工具
            // JSON Schema 是用来描述数据结构的，他可以用来验证数据是否符合要求，给大模型看
            // 大模型看完之后会自动组装成一个对象，符合下面这个格式，然后传到上面的函数中 { userId: 'xxxxxx' }
            schema: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: '用户id' },
                },
                required: ['userId'], // 必须有 userId 否则不调用该工具
            }
        })
    }
}
