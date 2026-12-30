<script setup>
/**
 * 手機與平板選單（1024px 以下）：面板由右往左滑入，內容再淡入、項目依序出現
 * 用原生 <dialog> 的 showModal()：焦點限制、Esc 關閉、背景不可操作都由瀏覽器處理
 * 設計稿：Figma「給TZ」208:385（寬 360）
 */
defineProps({
  /** [{ title, value }]，value 為連結路徑 */
  items: {
    type: Array,
    default: () => [],
  },
})

const open = defineModel('open', { type: Boolean, default: false })

const { app } = useRuntimeConfig()
const route = useRoute()
const dialogRef = ref(null)
const isWide = useMediaQuery('(min-width: 1024px)')

const isActive = (item) => isPathWithin(route.path, item.value)

const lockScroll = (locked) => {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

watch(open, (isOpen) => {
  if (isOpen) dialogRef.value?.showModal()
  else dialogRef.value?.close()
  lockScroll(isOpen)
})

// 換頁或畫面變寬（例如轉橫）到漢堡鈕不顯示時關閉，避免背景一直鎖住
watch([() => route.fullPath, isWide], () => {
  open.value = false
})

onBeforeUnmount(() => {
  if (open.value) lockScroll(false)
})
</script>

<template>
  <!-- 點面板以外的區域時，事件目標會是 dialog 本身 -->
  <dialog
    ref="dialogRef"
    aria-label="主選單"
    class="mobile-menu fixed inset-0 z-[60] m-0 size-full max-h-none max-w-none bg-transparent p-0"
    @close="open = false"
    @click.self="open = false"
  >
    <div class="panel absolute right-0 top-0 max-h-full w-[70%] max-w-[320px] overflow-y-auto bg-black/[.93] pb-6 pl-8 pr-[26px] pt-16 font-roboto font-light text-white">
      <button
        type="button"
        aria-label="關閉選單"
        class="absolute right-4 top-[9px] flex md:right-[calc(4.9vw-11px)] md:top-[10.5px] size-11 items-center justify-center touch:opacity-60"
        @click="open = false"
      >
        <!-- 與 Header 的漢堡鈕疊在同一個位置、同步變形，看起來是同一顆 -->
        <AtomMenuIcon :open="open" />
      </button>

      <nav aria-label="主選單">
        <ul>
          <li
            v-for="(item, index) in items"
            :key="item.value"
            class="fade-item border-b border-white/70"
            :style="{ '--index': index }"
          >
            <NuxtLink
              :to="item.value"
              class="flex h-12 items-center text-[19px] leading-none touch:opacity-60"
              :aria-current="isActive(item) ? 'page' : undefined"
              @click="open = false"
            >
              {{ item.title }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <img
        :src="withBase(app.baseURL, '/assets/menu/doodle.svg')"
        alt=""
        width="185"
        height="183"
        loading="lazy"
        class="fade-item mt-8"
        :style="{ '--index': items.length }"
      >
    </div>
  </dialog>
</template>

<style scoped>
.mobile-menu::backdrop {
  background: transparent;
}

/*
  進出場；不支援 @starting-style 的瀏覽器會直接出現，不影響使用
  dialog 的 display／overlay 要撐到面板收完（0.35s）才切換
*/
.mobile-menu {
  transition:
    display 0.35s allow-discrete,
    overlay 0.35s allow-discrete;
}

/* 收合途中不擋住後面的漢堡鈕與頁面 */
.mobile-menu:not([open]) {
  pointer-events: none;
}

/* 用裁切而不是位移：黑底看起來一樣是由右往左滑入，但關閉鈕能留在原位 */
.panel {
  clip-path: inset(0 0 0 100%);
  transition: clip-path 0.25s ease-in-out 0.1s;
}

.mobile-menu[open] .panel {
  clip-path: inset(0);
  transition: clip-path 0.15s ease-out;
}

/* 關閉時內容一起淡出，面板再收回 */
.fade-item {
  opacity: 0;
  transition: opacity 0.1s ease-out;
}

.mobile-menu[open] .fade-item {
  opacity: 1;
  transition: opacity 0.25s ease-out calc(0.1s + var(--index) * 0.04s);
}

@starting-style {
  .mobile-menu[open] .panel {
    clip-path: inset(0 0 0 100%);
  }

  .mobile-menu[open] .fade-item {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mobile-menu,
  .panel,
  .mobile-menu[open] .panel,
  .fade-item,
  .mobile-menu[open] .fade-item {
    transition: none;
  }
}
</style>
