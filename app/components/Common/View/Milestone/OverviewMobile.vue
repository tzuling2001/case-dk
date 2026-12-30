<script setup>
/**
 * 里程碑 Overview 手機版：畫面固定，往下捲一筆一筆更換
 * 設計稿：Figma「給TZ」89:2467 的里程碑區（寬 360）
 */
const props = defineProps({
  items: { type: Array, default: () => [] },
  skipTo: { type: [String, Number], default: '' },
  /** 上方 sticky chrome 的高度，內容從它下方開始 */
  offsetTop: { type: Number, default: 0 },
})

const emit = defineEmits(['focus', 'list'])

/** 每一筆的捲動距離 */
const PX_PER_ITEM = 50

const { app } = useRuntimeConfig()
const track = ref(null)
const index = ref(0)

const item = computed(() => props.items[index.value] || null)
const lastIndex = computed(() => Math.max(props.items.length - 1, 0))

const { trackHeight, scrollToIndex } = useMilestoneScrub({
  track,
  count: () => props.items.length,
  distance: (count) => Math.max(count - 1, 0) * PX_PER_ITEM,
  start: 'top top',
  onProgress: (progress) => {
    index.value = Math.round(progress * lastIndex.value)
  },
})

// 先載入前後幾張，換筆時才不會看到空白
const nearbyImages = computed(() => [
  ...new Set(props.items.slice(Math.max(index.value - 1, 0), index.value + 4).map((row) => row.image)),
])

watch(item, (value) => emit('focus', { index: index.value, item: value }), { immediate: true })

const scrollToYear = (year) =>
  scrollToIndex(props.items.findIndex((row) => String(row.date).startsWith(String(year))))

const scrollToId = (id, behavior) =>
  scrollToIndex(props.items.findIndex((row) => String(row.id) === String(id)), behavior)

defineExpose({ scrollToYear, scrollToId })
</script>

<template>
  <div class="relative w-full">
    <!-- 和上方的 chrome 一樣釘在 Header 下方，兩者才會一起停住 -->
    <section class="sticky top-header flex h-[calc(100dvh-theme(spacing.header))] w-full flex-col overflow-hidden bg-bgc-mist">
      <!-- top 3px：接在區塊頂端 3px 粗線的下緣；高度撐滿、寬度等比，左側約 1/4 在畫面外（設計稿 78／304） -->
      <img
        :src="withBase(app.baseURL, '/assets/milestone/lily-stem.webp')"
        alt=""
        width="304"
        height="496"
        loading="lazy"
        class="pointer-events-none absolute left-0 top-[3px] aspect-[304/496] h-[calc(100%-3px)] w-auto max-w-none -translate-x-1/4 opacity-[.16]"
      >

      <!-- 直線從 chrome 下緣延伸到螢幕底 40px；用 dvh，手機網址列收合時也會跟著撐滿 -->
      <div v-if="item" class="relative flex min-h-0 flex-1 flex-col px-8 pb-10" :style="{ paddingTop: `${offsetTop}px` }">
        <!-- 上下兩列等高，圖片固定在直線中央；文字長短不會影響版面 -->
        <div class="relative grid min-h-0 flex-1 grid-rows-[minmax(56px,1fr)_auto_minmax(118px,1fr)] pl-[22px]">
          <!-- 直線與上下方塊 -->
          <span class="absolute inset-y-0 left-[22px] w-px bg-black" aria-hidden="true" />
          <span class="absolute left-4 top-0 size-3 bg-black" aria-hidden="true" />
          <span class="absolute bottom-0 left-4 size-3 bg-black" aria-hidden="true" />

          <p class="flex gap-2.5 self-end pb-5 pl-[23px] text-[25px] leading-none tabular-nums">
            <span>{{ item.year }}</span>
            <span>{{ item.day }}</span>
          </p>

          <div class="-ml-[22px] flex items-center gap-3">
            <component
              :is="item.url ? 'a' : 'div'"
              :href="item.url || undefined"
              :target="item.url ? '_blank' : undefined"
              :rel="item.url ? 'noopener noreferrer' : undefined"
              class="relative block aspect-[196/97] min-w-0 flex-1 overflow-hidden bg-bgc"
              :class="item.url ? 'touch:opacity-60' : ''"
            >
              <Transition name="fade">
                <img
                  :key="item.id"
                  :src="item.image"
                  alt=""
                  class="absolute inset-0 size-full object-cover"
                  referrerpolicy="no-referrer"
                >
              </Transition>
            </component>
            <div class="flex w-20 shrink-0 flex-col gap-3">
              <button
                type="button"
                class="relative h-6 rounded-full border border-black bg-black text-[15px] font-light leading-none text-white after:absolute after:-inset-x-2 after:-inset-y-1.5 touch:opacity-60"
                @click="emit('list')"
              >
                LIST
              </button>
              <button
                v-if="skipTo"
                type="button"
                aria-label="快速跳轉至指定里程碑"
                class="relative h-6 rounded-full border border-black text-[15px] font-light leading-none after:absolute after:-inset-x-2 after:-inset-y-1.5 touch:opacity-60"
                @click="scrollToId(skipTo)"
              >
                SKIP
              </button>
            </div>
          </div>

          <div class="flex min-h-0 flex-col gap-2 overflow-hidden pl-[23px] pt-4">
            <p class="text-sm leading-[17px]">
              <span class="line-clamp-1">{{ item.brand }}</span>
              <span v-if="item.zh" class="line-clamp-1 font-medium">{{ item.zh }}</span>
            </p>
            <p class="line-clamp-3 whitespace-pre-line text-[15px] font-medium leading-[19px]">
              {{ item.description }}
            </p>
          </div>
        </div>
      </div>

      <div class="hidden" aria-hidden="true">
        <img v-for="src in nearbyImages" :key="src" :src="src" alt="" referrerpolicy="no-referrer">
      </div>
    </section>

    <div ref="track" class="-mt-[calc(100dvh-theme(spacing.header))] w-full" :style="{ height: trackHeight }" />
  </div>
</template>

<style scoped>
.fade-enter-active {
  transition: opacity 0.35s ease-out;
}

/* 舊圖留在底下不淡出，避免兩張都半透明時露出底色 */
.fade-leave-active {
  transition: opacity 0s linear 0.35s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-enter-active {
  z-index: 1;
}

@media (prefers-reduced-motion: reduce) {
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}
</style>
