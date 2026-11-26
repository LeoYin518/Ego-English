<template>
  <div
    v-if="isShow"
    class="search-backdrop fixed inset-0 w-full h-full z-40"
  />
  <Transition name="fade">
    <div v-if="isShow" class="search-overlay fixed inset-0 z-50 p-30 pt-20">
      <div
        :class="
          wordList.length > 0
            ? 'rounded-tr-[10px] rounded-tl-[10px]'
            : 'rounded-[10px]'
        "
        class="search-field flex items-center gap-2 w-1/2 mx-auto p-3 bg-white"
      >
        <el-icon size="20">
          <Search />
        </el-icon>
        <input
          v-focus
          placeholder="搜索"
          type="text"
          v-model="search"
          class="w-full h-full text-sm border-none rounded-lg p-2 focus:outline-none"
        />
      </div>
      <div
        v-if="wordList.length > 0"
        class="search-results w-1/2 mx-auto max-h-[500px] border-t border-hairline overflow-y-auto"
      >
        <div
          @click="copyWord(item.word)"
          v-for="item in wordList"
          :key="item.id"
          class="bg-white hover:bg-brand-tint text-ink p-4 cursor-pointer shadow-sm hover:shadow-md"
        >
          <div class="text-sm font-normal text-brand mb-1">
            {{ item.word }}
          </div>
          <div
            v-html="item.translation"
            class="text-sm text-ink-secondary mb-1 overflow-hidden line-clamp-2"
          />
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, customRef } from "vue";
import { Search } from "@element-plus/icons-vue";
import type { Word } from "@en/common/word";
import { getWordBookList } from "@/api/word-book";
import { ElMessage } from "element-plus";
const wordList = ref<Word[]>([]); //搜索结果
const isShow = ref(false); //用来展示弹框的显示和隐藏的
let timer: ReturnType<typeof setTimeout> | null = null;
const search = customRef((track, trigger) => {
  let value = ""; //默认值
  return {
    get() {
      track(); //告诉vue追踪value的值,追踪的是谁使用了它
      return value;
    },
    set(newValue: string) {
      value = newValue;
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        console.log(value);
        getList();
        trigger(); //告诉vue触发value的值，从而触发依赖
      }, 500);
    },
  };
}); //搜索的一个值
const getList = async () => {
  const res = await getWordBookList({
    word: search.value,
    page: 1,
    pageSize: 20,
  });
  if (res.success) {
    wordList.value = res.data!.list;
  }
};
const copyWord = (word: string) => {
  try {
    // 只有在 localhost 或 https 下才能使用, http 不行
    navigator.clipboard.writeText(word); 
    ElMessage.success("复制成功");
  } catch (error) {
    ElMessage.error("复制失败");
  }
};
// 注意:不能使用 keyup 事件
// keydown 按下 Ctrl+F 时，浏览器在 keydown 阶段就会打开查找框。等松开按键触发 keyup，默认行为已经执行了，e.preventDefault() 无法撤销它
window.addEventListener("keydown", (e: KeyboardEvent) => {
  // 控制隐藏页面的滚动条
  if (e.key === "f" && e.ctrlKey) {
    e.preventDefault();
    isShow.value = true;
    document.body.style.overflow = "hidden";
  }
  if (e.key === "Escape") {
    isShow.value = false;
    search.value = "";
    document.body.style.overflow = "auto";
  }
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all .5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.5);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: scale(1);
}
</style>
