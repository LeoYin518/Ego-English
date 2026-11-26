<template>
  <section
    class="profile-card w-80 overflow-hidden"
    aria-label="用户资料卡"
  >
    <div class="flex items-center gap-3 px-4 pb-3 pt-3.5">
      <div
        class="grid size-11 shrink-0 place-items-center rounded-full border border-hairline"
      >
        <img
          class="size-10 rounded-full object-cover"
          :src="avatar"
          loading="lazy"
        />
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex min-w-0 items-center gap-2">
          <div class="flex flex-col gap-1">
            <div
              class="truncate text-sm font-normal leading-5 text-ink"
              :title="displayName"
            >
              {{ displayName }}
            </div>
            <div
              v-if="bio"
              class="truncate text-xs leading-4 text-muted"
              :title="bio"
            >
              {{ bio }}
            </div>
          </div>
        </div>
        <div
          v-if="!isLoggedIn"
          class="mt-1 text-xs leading-4 text-muted"
        >
          登录后可同步词库进度与打卡数据
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2.5 px-4 pb-3 pt-2" v-if="isLoggedIn">
      <div
        class="profile-stat rounded-xl px-2.5 py-2.5"
      >
        <div class="text-xs leading-4 text-muted">单词数量</div>
        <div class="mt-1 text-lg font-light leading-[22px] text-ink">
          {{ userStore?.getUser?.wordNumber ?? 0 }}
        </div>
      </div>
      <div
        class="profile-stat profile-stat--warm rounded-xl px-2.5 py-2.5"
      >
        <div class="text-xs leading-4 text-muted">打卡天数</div>
        <div class="mt-1 text-lg font-light leading-[22px] text-ink">
          {{ userStore?.getUser?.dayNumber ?? 0 }}
        </div>
      </div>
    </div>

    <div
      class="flex gap-2.5 border-t border-hairline bg-white/75 px-4 pb-3.5 pt-3"
    >
      <button
        v-if="!isLoggedIn"
        class="profile-action ui-button ui-button--secondary flex-1"
        type="button"
        @click="loginHandle"
      >
        去登录
      </button>
      <template v-else>
        <button
          class="profile-action ui-button ui-button--secondary flex-1"
          type="button"
          @click="gotoPath('/setting/index')"
        >
          个人资料
        </button>
        <button
          class="profile-action profile-action--logout ui-button flex-1"
          type="button"
          @click="logoutHandle"
        >
          退出登录
        </button>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue"; //引入计算属性
import { useRouter } from "vue-router"; //引入路由
import { useUserStore } from "@/stores/user"; //引入用户信息
import { useAvatar } from "@/hooks/useAvatar";
import { useLogin } from "@/hooks/useLogin";
import { ElMessageBox } from "element-plus";
const { login, logout } = useLogin();
const { avatar } = useAvatar();
const userStore = useUserStore(); //初始化用户信息
const isLoggedIn = computed(() => !!userStore.getUser); //是否登录
const router = useRouter(); //初始化路由
const bio = computed(() => userStore.getUser?.bio ?? ""); //签名
const displayName = computed(() => userStore.getUser?.name ?? "游客"); //用户名
//跳转页面
const gotoPath = (path: string) => {
  router.push(path);
};
//去登录
const loginHandle = () => {
  login();
};
//退出登录
const logoutHandle = () => {
  ElMessageBox.confirm("确定退出登录吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    logout();
  });
};
</script>
