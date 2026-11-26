<template>
  <div class="course-page min-h-[60vh] bg-canvas-soft">
    <div class="page-shell mx-auto px-4 pt-12 pb-24">
      <!-- 标题 -->
      <header class="mb-12 text-center">
        <p
          class="text-sm font-medium text-brand tracking-wide uppercase mb-2"
        >
          Vocabulary Courses
        </p>
        <h1 class="page-title text-3xl font-light text-ink tracking-tight sm:text-4xl">
          精选课程
        </h1>
        <p class="mt-3 text-muted text-sm max-w-md mx-auto">
          一次购买，长期有效 · 覆盖高考、考研、四六级、托福雅思等
        </p>
      </header>

      <el-tabs type="card" v-model="currentTab" @tab-change="getList">
        <el-tab-pane name="list" label="精选课程"></el-tab-pane>
        <el-tab-pane
          v-if="userStore.user?.id"
          name="my"
          label="我的课程"
        ></el-tab-pane>
      </el-tabs>

      <!-- 课程卡片 3 列 -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="item in list"
          :key="item.id"
          class="course-card group bg-white overflow-hidden border border-hairline flex flex-col"
        >
          <div class="relative aspect-4/3 bg-zinc-100 overflow-hidden">
            <img
              :src="imageSrc(item.url)"
              :alt="item.name"
              class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div
              class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur text-xs font-medium text-ink-secondary shadow-sm"
            >
              词汇
            </div>
          </div>
          <div class="p-5 flex-1 flex flex-col">
            <h2 class="text-base font-normal text-ink line-clamp-1">
              {{ item.name }}
            </h2>
            <p
              class="mt-2 text-sm text-muted line-clamp-2 leading-relaxed flex-1"
            >
              {{ item.description }}
            </p>
            <div
              class="mt-4 pt-4 border-t border-hairline flex items-center justify-between gap-3"
            >
              <span class="text-xs text-muted truncate"
                >讲师 {{ item.teacher }}</span
              >
              <span class="ui-numeric text-lg font-light text-ink shrink-0"
                >¥{{ item.price }}</span
              >
            </div>
            <button
              type="button"
              @click="openPay(item)"
              class="ui-button ui-button--secondary mt-4 w-full"
            >
              {{ currentTab === "list" ? "购买课程" : "学习课程" }}
            </button>
          </div>
        </article>
      </div>
      <el-empty v-if="list?.length === 0" description="暂无课程" />
    </div>
    <CoursePay v-model="payVisible" :course="selectedCourse" />
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from "vue";
import type { CourseList } from "@en/common/course";
import { getCourseList, getMyCourse } from "@/api/course";
import { uploadUrl } from "@/api";
import CoursePay from "./components/Pay.vue";
import type { Course } from "@en/common/course";
import { useLogin } from "@/hooks/useLogin";
import { useUserStore } from "@/stores/user";
import { useRouter } from "vue-router";

const router = useRouter();
const userStore = useUserStore();
const currentTab = ref("list");
const { login } = useLogin();
const list = ref<CourseList | null>([]);
const payVisible = ref(false); //控制弹框的显示
const selectedCourse = ref<Course | null>(null); //选中的课程
const getList = async () => {
  if (currentTab.value === "list") {
    const res = await getCourseList();
    list.value = res.data;
  } else {
    const res = await getMyCourse();
    list.value = res.data;
  }
};
//打开支付弹框
const openPay = async (course: Course) => {
  await login();
  if (currentTab.value === "list") {
    payVisible.value = true;
    selectedCourse.value = course;
  } else {
    router.push(`/courses/learn/${course.id}/${course.name}`);
  }
};
const imageSrc = (url: string) => {
  return uploadUrl + url;
};
onMounted(() => {
  getList();
});
</script>
