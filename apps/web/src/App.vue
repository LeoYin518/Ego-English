<template>
  <RouterView />
  <Search />
  <Login />
</template>

<script setup lang="ts">
import { RouterView } from "vue-router";
import Search from "./components/Search/index.vue";
import Login from "./components/Login/index.vue";
import { provide, ref, watch } from "vue";
import { IS_SHOW_LOGIN } from "./components/Login/type";
provide(IS_SHOW_LOGIN, ref(false)); // 是否显示登录框 并且扩展为全局调用 默认不显示

import { useSocket } from "./hooks/useSocket.ts";
import { useUserStore } from "./stores/user.ts";
import { Tracker } from "@en/tracker";

const tracker = new Tracker({
  baseUrl: "/api/v1", // 基础URL
  uv: {
    api: "/tracker/uv", // uv上报接口
    updateApi: "/tracker/update-uv", // uv更新UserId接口
  },
  pv: {
    api: "/tracker/pv", // pv上报接口
  },
  event: {
    api: "/tracker/event", // 事件上报接口
  },
  error: {
    api: "/tracker/error", // 错误上报接口
  },
  performance: {
    api: "/tracker/performance", // 性能上报接口
  },
});
const userStore = useUserStore();
const { connect, disconnect, getSocket } = useSocket();
watch(
  () => userStore.user?.id,
  (newValue) => {
    if (newValue) {
      tracker.setUserId(newValue);
      connect();
    } else {
      disconnect();
    }
  },
  { immediate: true },
);
</script>
