import { Injectable, OnModuleInit } from '@nestjs/common';
import { createDeepSeek, createCheckpoint, createDeepSeekReasoner, createBochaSearch } from '../llm/llm.config.js';
import { PostgresSaver } from '@langchain/langgraph-checkpoint-postgres';
import type { ChatRoleType, ChatDto } from "@en/common/chat/index.js";
import type { AIMessageChunk, ReactAgent } from "langchain";
import { chatMode } from '../prompt/prompt.mode.js';
import { createAgent } from "langchain";
import { ResponseService } from '@libs/shared';

@Injectable()
export class ChatService implements OnModuleInit {
  private checkPointer: PostgresSaver

  constructor(
    private readonly responseService: ResponseService
  ) { }

  async onModuleInit() {
    // 初始化
    this.checkPointer = await createCheckpoint()
  }

  async streamCompletion(createChatDto: ChatDto) {
    // 确定模型
    let model = createDeepSeek() //普通模型
    if (createChatDto.deepThink) {
      model = createDeepSeekReasoner() //深度思考模型
    }

    // 校验模式
    const findMode = chatMode.find(item => item.role === createChatDto.role)
    if (!findMode) {
      throw new Error('模式不存在')
    }

    // webSearch 提示词增强
    let prompt = findMode.prompt
    const content = createChatDto.content
    if (createChatDto.webSearch) {
      const webSearchPrompt = await createBochaSearch(content)
      prompt += `请根据以下搜索结果回答问题：${webSearchPrompt}(并且返回你参考的网站名称)，用户问题：${content}`
    }

    //role->normal userId->123 content->你好
    //1.通过role读取对应的Agent
    const agent = createAgent({
      model: model, //模型
      systemPrompt: prompt, //系统提示词
      checkpointer: this.checkPointer, //检查点
    })

    if (!agent) {
      throw new Error('模式不存在')
    }
    //2.组装消息格式
    const id = `${createChatDto.userId}-${createChatDto.role}`
    const stream = agent.stream({
      messages: [{ role: 'human', content }]
    }, {
      configurable: { thread_id: id }, //用于做会话隔离 + 历史记录存储
      streamMode: "messages" //流式输出模式
    })
    return stream //返回的是一个迭代器
  }

  async findAll(userId: string, role: ChatRoleType) {
    const messages = await this.checkPointer.get({
      configurable: { thread_id: `${userId}-${role}` }
    })
    const list = messages?.channel_values?.messages as AIMessageChunk[]
    if (!list) return this.responseService.success([]) //如果历史记录为空，则返回空数组
    return this.responseService.success(list.map(item => ({
      content: item.content,
      role: item.type,
      reasoning: item.additional_kwargs?.reasoning_content, // 深度思考的内容
    })))
  }
}
