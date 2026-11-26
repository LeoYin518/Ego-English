<template>
  <div class="home-page page-shell mx-auto pb-30">
    <!-- 🎯 背景区域 -->
    <div class="home-hero relative flex justify-between">
      <div
        class="hero-backdrop absolute inset-0"
      />
      <div class="hero-copy relative z-8">
        <span
          class="hero-eyebrow rounded-full"
          >坚持5天打卡学习</span
        >
        <div class="hero-title pt-8">
          通过跟AI对话，提高你的英语水平
        </div>
        <div class="hero-description pt-5 text-ink-secondary">
          超1000000学员的选择，提升您的英语能力
        </div>
        <div class="flex items-center gap-2 pt-10">
          <button
            @click="showLogin"
            class="ui-button ui-button--primary"
          >
            立即学习
          </button>
          <button
            class="ui-button ui-button--secondary"
          >
            查看课程
          </button>
        </div>
      </div>
      <div class="hero-visual relative z-8">
        <Hologram />
      </div>
    </div>

    <!-- 📖 描述区域 -->
    <div class="home-intro text-center">
      <div class="section-title text-2xl text-why font-light text-ink">
        为什么选择我们?
      </div>
      <div class="text-1xl text-why-content font-light text-ink-secondary mt-4">
        我们经过科学的验证，AI学习英语的效果比传统学习方式更好，更高效。
      </div>
    </div>

    <!-- 📊 数据统计区域 -->
    <div class="home-stats flex items-center justify-between">
      <template v-for="(item, index) in stats" :key="item.label">
        <div class="flex-1 text-center">
          <div class="flex items-baseline justify-center gap-1">
            <span class="text-4xl font-light text-ink stat-number">{{
              item.value
            }}</span>
            <span class="text-2xl font-light text-brand">{{
              item.suffix
            }}</span>
          </div>
          <div class="text-muted mt-2">{{ item.label }}</div>
        </div>
        <div v-if="index < stats.length - 1" class="w-px h-16 bg-hairline" />
      </template>
    </div>

    <!-- ✨ 核心优势区域 -->
    <div class="home-features-heading relative text-center py-8 mb-6">
      <!-- 装饰性光晕背景 -->
      <div
        class="feature-glow"
      />
      <div class="relative z-10 text-intro">
        <span
          class="inline-block text-core px-4 py-1.5 bg-brand-tint text-brand text-sm font-medium rounded-full mb-4"
          >✨ 核心优势</span
        >
        <div
          class="section-title text-3xl font-light core-title text-ink"
        >
          重新定义英语学习方式
        </div>
        <div
          class="text-base text-muted mt-4 mx-auto core-content leading-relaxed"
        >
          融合前沿 AI
          技术与语言学研究，打造沉浸式学习体验，让每一分钟的学习都更有价值
        </div>
      </div>
    </div>

    <!-- 🃏 特性卡片区域 -->
    <div
      class="grid cards-container grid-cols-3 gap-6"
      style="perspective: 1000px"
    >
      <div
        v-for="(item, index) in abouts"
        :key="item.title"
        class="about-card group relative overflow-hidden p-8 bg-white border border-hairline"
        :style="{ animationDelay: `${index * 100}ms` }"
      >
        <!-- 装饰性背景图案 -->
        <div
          class="feature-decoration"
        />
        <div
          class="feature-decoration"
        />

        <!-- 图标区域 -->
        <div
          class="feature-icon relative z-10 flex items-center justify-center mb-6"
        >
          {{ item.icon }}
        </div>

        <!-- 内容区域 -->
        <div class="relative z-10">
          <div class="text-xl font-light text-ink mb-3">
            {{ item.title }}
          </div>
          <div class="text-sm text-muted leading-relaxed">
            {{ item.content }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLogin } from "@/hooks/useLogin.ts";
import Hologram from "./components/Hologram.vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onMounted, reactive } from "vue";

const { login } = useLogin();

gsap.registerPlugin(ScrollTrigger);
const stats = reactive([
  { value: 0, suffix: "+", label: "累计学员", target: 1000000 },
  { value: 0, suffix: "+", label: "精品课程", target: 500 },
  { value: 0, suffix: "%", label: "学员满意度", target: 98 },
  { value: 0, suffix: "+", label: "学习时长(小时)", target: 5000000 },
]);

const abouts = reactive([
  {
    icon: "🖼️",
    title: "AI情境学习",
    content:
      "沉浸式场景模拟，让你在真实语境中自然习得英语，告别枯燥的死记硬背。",
  },
  {
    icon: "🧠",
    title: "智能对话练习",
    content: "AI 实时纠错反馈，个性化对话训练，24小时随时练习口语表达。",
  },
  {
    icon: "🎤",
    title: "科学词汇记忆",
    content: "基于艾宾浩斯遗忘曲线，智能安排复习计划，让单词真正记住。",
  },
]);

const initProject = () => {
  // 数字动态
  stats.forEach((item) => {
    gsap.to(item, {
      value: item.target,
      duration: 1.5,
      ease: "power4.out",
      modifiers: {
        value: (v) => Math.round(v), // 或 gsap.utils.snap(1)
      },
    });
  });
  // 重新定义英语学习方式文本
  gsap.fromTo(
    ".text-intro",
    {
      opacity: 0,
      y: 40,
    },
    {
      opacity: 1,
      y: 0,
      duration: 0.5,
      ease: "power4.out",
      scrollTrigger: {
        trigger: ".cards-container",
        start: "top 80%",
      },
    },
  );

  // 卡片
  const cards = gsap.utils.toArray(".about-card") as HTMLElement[];
  cards.forEach((item, index) => {
    gsap.fromTo(
      item,
      {
        opacity: 0,
        y: 40,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.2,
        ease: "power2.out",
        delay: index * 0.08,
        scrollTrigger: {
          trigger: ".cards-container",
          start: "top 75%",
        },
      },
    );
  });
};

const showLogin = () => {
  login();
};

onMounted(() => {
  initProject();
});
</script>
