<template>
  <div
    class="conversation-sidebar p-5 w-[256px] border-r border-hairline"
  >
    <button
      type="button"
      @click="changeActive(value)"
      :aria-pressed="active === value.id"
      :class="{ 'bg-purple-300': active === value.id }"
      class="conversation-item"
      v-for="value in chatMode"
      :key="value.id"
    >
      <span class="conversation-label">
        {{ value.label }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import type { ChatModeList, ChatMode } from "@en/common/chat";
import { getChatMode } from "@/api/chat";
const emits = defineEmits(["onGetRole"]);
const chatMode = ref<ChatModeList | null>([]); //消息模式列表
const active = ref<string | null>(null); //当前激活的id
//切换消息模式
const changeActive = (value: ChatMode) => {
  active.value = value.id;
  emits("onGetRole", value.role); //派发role
};
//获取消息模式列表
const getChatModeList = async () => {
  const res = await getChatMode();
  chatMode.value = res.data;
  active.value = res.data![0]!.id; //默认选中第一个
  emits("onGetRole", res.data![0]!.role); //派发role
};
onMounted(() => {
  getChatModeList();
});
</script>
