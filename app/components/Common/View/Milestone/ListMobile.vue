<script setup>
/**
 * 里程碑 List 手機版：後台勾選的項目（最多 15 筆），由新到舊，點擊開啟來源連結
 * 設計稿：Figma「給TZ」207:68、208:190（寬 360）
 */
const props = defineProps({
  /** mobileListItems() 的結果 */
  items: { type: Array, default: () => [] },
  skipTo: { type: [String, Number], default: '' },
  /** 上方 sticky chrome 的下緣位置（含 Header），捲動定位時要扣掉 */
  scrollOffset: { type: Number, default: 0 },
})

/** year：目前捲到的年份；overview：切到 Overview；skip：SKIP 的目標不在清單內，交給父層處理 */
const emit = defineEmits(['year', 'overview', 'skip'])

const root = ref(null)
const groups = computed(() => groupByYear(props.items))

const formatDate = (item) => (item.day ? `${item.year}.${item.day}` : item.year || item.date)

const scrollToElement = (element, offset) => {
  if (!element) return
  window.scrollTo({
    top: window.scrollY + element.getBoundingClientRect().top - offset,
    behavior: 'smooth',
  })
}

const scrollToYear = (year) =>
  scrollToElement(root.value?.querySelector(`[data-year="${CSS.escape(String(year))}"]`), props.scrollOffset)

const skip = () => {
  const row = root.value?.querySelector(`[data-milestone-id="${CSS.escape(String(props.skipTo))}"]`)
  if (!row) return emit('skip')
  scrollToElement(row, window.innerHeight / 2)
}

// 目前年份：標題已捲到 chrome 下緣的最後一組；都還沒到就是第一組
const updateYear = () => {
  const sections = [...(root.value?.querySelectorAll('[data-year]') || [])]
  if (!sections.length) return
  const passed = sections.filter((el) => el.getBoundingClientRect().top <= props.scrollOffset + 24)
  emit('year', Number((passed.at(-1) || sections[0]).dataset.year))
}

let frame = 0
const scheduleUpdate = () => {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    updateYear()
  })
}

watch(groups, updateYear, { flush: 'post' })

onMounted(() => {
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  updateYear()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', scheduleUpdate)
  cancelAnimationFrame(frame)
})

defineExpose({ scrollToYear })
</script>

<template>
  <!-- pt-header：chrome 釘住時比原本位置低一個 Header，留出這段才不會蓋到第一組 -->
  <div ref="root" class="relative bg-bgc-mist pt-header">
    <section v-for="group in groups" :key="group.year" :data-year="group.year" class="pb-4">
      <h2 class="px-8 text-right text-[37px] leading-[47px]">{{ group.year }}</h2>
      <ul class="border-t border-black/50">
        <li
          v-for="item in group.rows"
          :key="item.id"
          :data-milestone-id="item.id"
          class="border-b border-black/50"
        >
          <component
            :is="item.url ? 'a' : 'div'"
            :href="item.url || undefined"
            :target="item.url ? '_blank' : undefined"
            :rel="item.url ? 'noopener noreferrer' : undefined"
            class="grid h-[26px] grid-cols-[58px_minmax(0,1fr)_minmax(0,1.6fr)] items-center gap-2.5 px-8 text-[11px] leading-none transition-colors active:bg-black active:text-white"
          >
            <span class="tabular-nums">{{ formatDate(item) }}</span>
            <span class="truncate py-1 font-light">{{ item.description }}</span>
            <span class="truncate py-1 text-right font-medium">{{ item.title }}</span>
          </component>
        </li>
      </ul>
    </section>

    <!-- 按鈕固定在底部，清單在交界處淡出 -->
    <div class="pointer-events-none sticky bottom-0 z-10 flex justify-center gap-2 bg-gradient-to-t from-bgc-mist from-60% to-transparent pb-6 pt-12">
      <button
        type="button"
        class="pointer-events-auto relative h-6 w-[113px] rounded-full border border-black bg-black text-[15px] font-light leading-none text-white after:absolute after:-inset-x-1 after:-inset-y-2.5 touch:opacity-60"
        @click="emit('overview')"
      >
        OVERVIEW
      </button>
      <button
        v-if="skipTo"
        type="button"
        aria-label="快速跳轉至指定里程碑"
        class="pointer-events-auto relative h-6 w-20 rounded-full border border-black bg-bgc-mist text-[15px] font-light leading-none after:absolute after:-inset-x-1 after:-inset-y-2.5 touch:opacity-60"
        @click="skip"
      >
        SKIP
      </button>
    </div>
  </div>
</template>
