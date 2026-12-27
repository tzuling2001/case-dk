<script setup>
/**
 * 手機與平板選單（1024px 以下）：右側滑入的面板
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

const isActive = (item) => route.path.replace(/\/$/, '') === item.value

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
    <div class="panel absolute right-0 top-0 max-h-full w-[70%] max-w-[320px] overflow-y-auto bg-black/[.93] pb-6 pl-8 pr-[26px] pt-16 font-helvetica font-light text-white">
      <button
        type="button"
        aria-label="關閉選單"
        class="absolute right-[15px] top-[9px] flex md:right-[calc(4.9vw-11px)] md:top-[10.5px] size-11 items-center justify-center"
        @click="open = false"
      >
        <span class="absolute h-0.5 w-[22.5px] rotate-45 bg-current" aria-hidden="true" />
        <span class="absolute h-0.5 w-[22.5px] -rotate-45 bg-current" aria-hidden="true" />
      </button>

      <nav aria-label="主選單">
        <ul>
          <li v-for="item in items" :key="item.value" class="border-b border-white/70">
            <NuxtLink
              :to="item.value"
              class="flex h-12 items-center text-[19px] leading-none"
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
        class="mt-8"
      >
    </div>
  </dialog>
</template>

<style scoped>
.mobile-menu::backdrop {
  background: transparent;
}

/* 進出場；不支援 @starting-style 的瀏覽器會直接出現，不影響使用 */
.mobile-menu,
.panel {
  transition:
    transform 0.35s ease-out,
    display 0.35s allow-discrete,
    overlay 0.35s allow-discrete;
}

.panel {
  transform: translateX(100%);
}

.mobile-menu[open] .panel {
  transform: none;
}

@starting-style {
  .mobile-menu[open] .panel {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mobile-menu,
  .panel {
    transition: none;
  }
}
</style>
