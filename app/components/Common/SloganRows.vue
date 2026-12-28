<script setup>
/**
 * 手幅展示：正反面兩張一組
 * 768px 以上（Figma 25:724）：上下兩排錯開；外框固定並撐滿一個畫面，頁面往下捲時兩排一起往左移
 * 手機：單欄直排，每組滿版寬
 */
const props = defineProps({
  /** [{ id, front, back, alt, url }]；整組共用一個外部連結 */
  items: { type: Array, default: () => [] },
  /** 固定區間的捲動進度 0～1，由 PhotosFrame 提供 */
  progress: { type: Number, default: 0 },
})

/** 橫列超出畫面的寬度（px），外框用它決定要固定多長的捲動距離；手機為 0 */
const distance = defineModel('distance', { type: Number, default: 0 })

const numbered = computed(() => withNumber(props.items))
const rows = computed(() => splitRows(numbered.value))
const altOf = (item, side) => (item.alt ? `${item.alt}（${side}）` : '')

/** 橫移追上捲動位置的秒數，數字越大延遲感越重 */
const SCRUB_SECONDS = 0.9

const { $gsap: gsap } = useNuxtApp()
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const root = ref(null)
const rail = ref(null)
let resizeObserver = null

const measure = () => {
  distance.value = Math.max(0, rail.value.offsetWidth - rail.value.parentElement.clientWidth)
}

onMounted(() => {
  measure()
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(rail.value)
  resizeObserver.observe(rail.value.parentElement)
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  gsap.killTweensOf(rail.value)
})

// 不直接跟著捲動，而是緩緩追上目標位置；每次捲動都從目前位置重新出發
watch(() => props.progress * distance.value, (shift) => {
  gsap.to(rail.value, {
    x: -shift,
    duration: reducedMotion.value ? 0 : SCRUB_SECONDS,
    ease: 'power3.out',
    overwrite: true,
  })
})

// 用 Tab 鍵移到畫面外的手幅時，把頁面捲到它出現的位置
function onFocusIn({ target }) {
  if (!distance.value || !target.matches(':focus-visible')) return
  const offset = target.getBoundingClientRect().left - rail.value.getBoundingClientRect().left
  const shift = clamp(offset - window.innerWidth * 0.3, 0, distance.value)
  window.scrollBy({ top: shift - props.progress * distance.value })
}

// 由左到右依序淡入；上下兩排各自的位置不同，所以用水平位置分組
useStaggerReveal(root, () => props.items, {
  groupOf: (el) => Math.round(el.getBoundingClientRect().left),
  stagger: 80,
})
</script>

<template>
  <div ref="root">
    <ul class="space-y-8 px-8 md:hidden">
      <li v-for="item in numbered" :key="item.id" data-reveal class="slogan">
        <CommonPhotoLink :url="item.url" class="grid grid-cols-2 gap-0.5">
          <CommonPhotoTile class="aspect-[89/169]" :image="item.front" :alt="altOf(item, '正面')" />
          <CommonPhotoTile class="aspect-[89/169]" :image="item.back" :alt="altOf(item, '背面')" />
        </CommonPhotoLink>
        <p class="mt-1.5 text-[13px] leading-4">＃{{ item.number }}</p>
      </li>
    </ul>

    <div class="hidden md:block" @focusin="onFocusIn">
      <div
        ref="rail"
        class="w-max space-y-[34px] pl-[6.8vw] pr-[4.9vw] will-change-transform"
      >
        <ul
          v-for="(row, rowIndex) in rows"
          :key="rowIndex"
          class="flex gap-[8vw]"
          :class="rowIndex % 2 ? 'pl-[12vw]' : ''"
        >
          <li v-for="item in row" :key="item.id" data-reveal class="slogan shrink-0">
            <CommonPhotoLink :url="item.url" class="flex gap-0.5">
              <CommonPhotoTile class="tile" :image="item.front" :alt="altOf(item, '正面')" />
              <CommonPhotoTile class="tile" :image="item.back" :alt="altOf(item, '背面')" />
            </CommonPhotoLink>
            <p class="mt-1 text-[13px] leading-4">＃{{ item.number }}</p>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
/*
  以高度為準，讓兩排剛好撐滿固定的一個畫面（設計稿高 756 時約為 89×169）
  392px 是標題、兩行編號、排距與底部資訊列的高度
*/
.tile {
  height: max(56px, calc((100vh - 392px) / 2));
  aspect-ratio: 89 / 169;
}

/* 只在有 JS、且沒有要求減少動態效果時才先隱藏，其他情況直接顯示 */
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  .slogan {
    opacity: 0;
    transition:
      opacity 0.8s ease-out var(--reveal-delay, 0s),
      transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) var(--reveal-delay, 0s);
  }

  /* 手機直列與照片牆相同：由下往上位移並淡入；橫列只淡入 */
  @media (max-width: 767.98px) {
    .slogan {
      transform: translateY(15%);
    }
  }

  .slogan.is-in {
    opacity: 1;
    transform: none;
  }
}
</style>
