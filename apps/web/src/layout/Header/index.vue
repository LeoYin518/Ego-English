<template>
  <header
    class="site-header flex items-center h-20 border-b border-hairline justify-center sticky top-0 bg-white z-10"
  >
    <div class="site-header-inner page-shell flex items-center justify-between">
      <div class="brand-lockup" aria-label="English App">
        <svg class="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path
            class="brand-mark-page"
            d="M5 11.5C11.5 11.5 16.5 14 20 18.5V32C16 27.7 11 25.5 5 25.5V11.5Z"
          />
          <path
            class="brand-mark-wing"
            d="M20 18.5C24.5 10.5 30 6.5 36 5C35 15 29.5 23.5 20 28V18.5Z"
          />
          <path
            class="brand-mark-fold"
            d="M23 29C27.5 25 31 22.8 35.5 22V28C30.5 28.3 26.3 30 23 32V29Z"
          />
        </svg>
        <span class="brand-wordmark">English <span>App</span></span>
      </div>
      <template v-for="route in routes" :key="route.path">
        <div
          @click="gotoPath(route.path)"
          :class="isActive(route.path)"
          class="site-nav-item flex items-center gap-2 cursor-pointer rounded-[10px] px-2 py-1"
        >
          <el-icon>
            <component :is="route.icon" />
          </el-icon>
          <span>{{ route.name }}</span>
        </div>
      </template>
      <div
        class="nav-counter flex items-center gap-2 rounded-full px-2 py-1"
      >
        <el-icon>
          <Sunny />
        </el-icon>
        <span class="font-light text-sm">{{
          userStore.getUser?.wordNumber ?? 0
        }}</span>
      </div>
      <div
        class="nav-counter nav-counter--warm flex items-center gap-2 rounded-full px-2 py-1"
      >
        <el-icon>
          <Star />
        </el-icon>
        <span class="font-light text-sm">{{
          userStore.getUser?.dayNumber ?? 0
        }}</span>
      </div>
      <el-popover :width="340">
        <template #reference>
          <div
            class="nav-profile flex items-center gap-2 border-l cursor-pointer border-hairline pl-4"
          >
            <img class="w-10 h-10 rounded-full ml-2 mr-2" :src="avatar" />
            <span class="text-sm font-light">{{
              userStore.getUser?.name ?? "游客"
            }}</span>
          </div>
        </template>
        <Profile />
      </el-popover>
    </div>
  </header>
</template>

<script setup lang="ts">
import {
  Sunny,
  Star,
  HomeFilled,
  Notebook,
  MagicStick,
  Reading,
  Setting,
} from "@element-plus/icons-vue";
import { useRouter } from "vue-router";
import { watch, ref } from "vue";
import { useUserStore } from "@/stores/user";
import Profile from "../Profile/index.vue";
import { useAvatar } from "@/hooks/useAvatar";
import { useLogin } from "@/hooks/useLogin";
const { avatar } = useAvatar();
const { login } = useLogin();
const userStore = useUserStore();
const router = useRouter();
const currentPath = ref("");
const routes = [
  { path: "/", name: "主页", icon: HomeFilled, isAuth: false }, //不需要登录
  { path: "/chat/index", name: "AI", icon: MagicStick, isAuth: true }, //需要登录
  { path: "/word-book/index", name: "词库", icon: Notebook, isAuth: false }, //不需要登录
  { path: "/courses/index", name: "课程", icon: Reading, isAuth: false }, //不需要登录
  { path: "/setting/index", name: "设置", icon: Setting, isAuth: true }, //需要登录
];
const isActive = (path: string) => {
  return currentPath.value === path
    ? "bg-blue-200 text-blue-700"
    : "text-gray-500 hover:bg-blue-200 hover:text-blue-700";
};
watch(
  () => router.currentRoute.value,
  (newVal) => {
    currentPath.value = newVal.path;
  },
  {
    immediate: true,
  },
);
const gotoPath = async (path: string) => {
  const isAuth = routes.find((route) => route.path === path)?.isAuth ?? false;
  //如果是true表示必须登录
  if (isAuth) {
    await login();
    //如果登录了下面的代码才会走
    if (userStore.getUser) {
      router.push(path);
    }
  } else {
    router.push(path);
  }
};
</script>
