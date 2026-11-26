<template>
  <div class="chat-workspace flex-1 h-[750px] p-5 flex flex-col">
      <div class="chat-messages flex-1 overflow-y-auto">
          <div v-for="(item, index) in list" :key="index">
              <div class="flex justify-end items-center  gap-4 mt-5 mb-5 mr-5" v-if="item.role === 'human'">
                  <div class="human-message text-sm text-white max-w-[80%] rounded-lg p-2">
                      {{ item.content }}
                  </div>
                  <div>
                      <el-avatar :size="35">user</el-avatar>
                  </div>
              </div>
              <div class="flex justify-start items-center gap-4 mt-5 mb-5" v-else>
                  <div> <el-avatar :size="35">AI</el-avatar></div>
                  <div>
                      <div v-if="item.role === 'ai' && item.reasoning" class="text-[12px] text-muted max-w-[80%] p-2">
                          {{ item.reasoning }}
                      </div>
                      <div v-if="item.role === 'ai' && item.content !== ''"
                          class="text-sm text-ink-secondary max-w-[80%] bg-white rounded-lg mt-2 deepseek-markdown"
                          v-html="parseMarkdown(item.content)" />
                  </div>
              </div>
          </div>
          <div ref="chatRef"></div>
      </div>
      <div class="chat-composer flex p-5 border-t border-hairline box-border flex-col gap-3">
          <!-- 功能选项 -->
          <div class="flex items-center gap-3">
              <div class="chat-option flex items-center gap-1 px-3 py-1 rounded-full text-xs cursor-pointer transition-all border"
                  :class="deepThink
                      ? 'bg-purple-100 border-purple-400 text-purple-700'
                      : 'bg-gray-100 border-gray-200 text-gray-500 hover:bg-gray-200'"
                  @click="deepThink = !deepThink">
                  <span>🧠</span>
                  <span>深度思考</span>
              </div>
              <div class="chat-option flex items-center gap-1 px-3 py-1 rounded-full text-xs cursor-pointer transition-all border"
                  :class="webSearch
                      ? 'bg-blue-100 border-blue-400 text-blue-700'
                      : 'bg-gray-100 border-gray-200 text-gray-500 hover:bg-gray-200'"
                  @click="webSearch = !webSearch">
                  <span>🌐</span>
                  <span>联网搜索</span>
              </div>
          </div>
          <!-- 输入框 -->
          <div class="flex">
              <el-input @keyup.enter="sendMessage" type="textarea" :rows="2" v-model="message" placeholder="请输入内容" />
              <el-button class="ml-2" :icon="Position" type="primary" @click="sendMessage"></el-button>
              <el-button v-show="!isRecording" class="ml-2" :icon="Mic" @click="startRecording"></el-button>
              <el-button v-show="isRecording" class="ml-2" :icon="VideoPause" @click="stopRecording"></el-button>
          </div>
      </div>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef, watch, nextTick } from 'vue'
import { Mic, Position, VideoPause } from '@element-plus/icons-vue';
import type { ChatMessageList } from '@en/common/chat';
import { marked } from 'marked';
import '@/assets/css/deep-seek.css';
import { useVoiceToText } from '@/hooks/useVoiceToText';
const { start, stop, isRecording } = useVoiceToText({ lang: "zh-CN", continuous: true, interimResults: true, maxAlternatives: 1 });
const emits = defineEmits(['onSendMessage'])
const chatRef = useTemplateRef<HTMLDivElement>('chatRef') //读取DOM元素
const props = defineProps<{
  list?: ChatMessageList | null //消息列表 后续通过props传入
}>()
const deepThink = ref(false) //深度思考
const webSearch = ref(false) //联网搜索
const message = ref<string>('') //发送的内容
//发送消息
const sendMessage = () => {
  if (!message.value) return
  emits('onSendMessage', message.value, deepThink.value, webSearch.value)
  message.value = ''
}
//markdown解析HTML
const parseMarkdown = (content: string) => {
  if (!content) return ''
  return marked.parse(content)
}
// 开启录音
const startRecording = () => {
    start((result: string) => {
        message.value = result;
    })
}
// 停止录音
const stopRecording = () => {
    stop()
    sendMessage()
}
//监听消息列表，滚动到最底部
watch(() => props.list, () => {
  nextTick(() => {
      chatRef.value?.scrollIntoView({ behavior: 'smooth' })
  })
}, {
  immediate: true,
  deep: true
})
</script>