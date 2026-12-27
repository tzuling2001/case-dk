<script setup>
// ===============================
// Constants
// ===============================
/** 時間軸 scrub 總距離（視窗高倍數，不含 sticky 本身那一屏） */
const TIMELINE_SCROLL = 5

const EMPTY_COPY = { brand: '', zh: '', description: '', year: '', day: '', yearNum: null }

// ===============================
// Props / Emits
// ===============================
const props = defineProps({
  items: { type: Array, default: () => [] },
  skipTo: { type: [String, Number], default: '' },
})

const emit = defineEmits(['focus'])

// ===============================
// Refs
// ===============================
const rail = ref(null)
const timelineMain = ref(null)
const active = ref(null)

// ===============================
// Derived（焦點內容，由 Child/TimeLine 的 @focus 更新）
// ===============================
const copy = computed(() => {
  const item = active.value
  if (!item) return EMPTY_COPY

  return {
    brand: item.brand,
    zh: item.zh,
    description: item.description || '',
    year: item.year,
    day: item.day,
    yearNum: item.yearNum,
  }
})

// ===============================
// fn
// ===============================
function onFocus(payload) {
  active.value = payload.item
  emit('focus', payload)
}

const { trackHeight, scrollToIndex } = useMilestoneScrub({
  track: timelineMain,
  count: () => props.items.length,
  distance: () => window.innerHeight * TIMELINE_SCROLL,
  onProgress: (progress) => rail.value?.setProgress(progress),
})

function scrollToYear(year) {
  scrollToIndex(rail.value?.indexOfYear(year) ?? -1)
}

function scrollToId(id) {
  scrollToIndex(rail.value?.indexOfId(id) ?? -1)
}

function selectSkipTo() {
  if (!props.skipTo) return
  scrollToId(props.skipTo)
}

defineExpose({ scrollToYear, scrollToId })
</script>

<template>
  <div class="relative w-full">
    <section
      id="timeline"
      class="sticky top-0 h-screen w-full overflow-hidden"
    >
      <CommonViewMilestoneChildTimeLine
        ref="rail"
        :items="items"
        @focus="onFocus"
      />

      <!-- 焦點標記：垂直導線 + 品牌／中文說明 -->
      <div class="pointer-events-none absolute inset-0 z-25">
        <div class="absolute inset-y-0 left-[31%] w-px bg-black/15" />
        <div class="absolute left-[30.7%] top-[65%] z-50 flex h-[160px] items-center gap-3">
          <span class="block size-2.5 shrink-0 bg-black" aria-hidden="true" />
          <div class="text-xl font-light leading-normal md:text-2xl">
            <p class="font-normal">{{ copy.brand }}</p>
            <p v-if="copy.zh" class="font-medium">{{ copy.zh }}</p>
          </div>
        </div>
      </div>

      <!-- Overview 專用：焦點日期 / 說明 / 快速跳轉 -->
      <div class="pointer-events-none absolute flex justify-between gap-8 inset-x-0 bottom-0 z-25 px-10 md:px-16 py-4">
        <div class="flex shrink-0 items-end gap-2 leading-[1]">
          <h5 class="flex items-center gap-1 text-[clamp(56px,7.5vw,96px)]">
            <AtomDecoRollingCount :value="copy.year" :duration="0.6" />
            <p>.</p>
            <AtomDecoRollingCount :value="copy.day" :duration="0.6" />
          </h5>
          <button
            type="button"
            aria-label="快速跳轉至指定里程碑"
            class="uppercase border mb-2 bg-black border-black border-transparent text-white rounded-full p-2 text-[16px] font-light transition-all duration-300 hover:bg-white hover:text-black hover:border-black pointer-events-auto cursor-pointer"
            @click="selectSkipTo"
          >
            skip
          </button>
        </div>

        <div v-if="copy.description" class="min-w-0 max-w-[560px]">
          <AtomDecoHoverMarqueeText
            :text="copy.description"
            :lines="2"
            :speed="48"
            :return-duration="1.1"
            class="w-full whitespace-pre-line font-medium md:text-4xl"
          />
        </div>
      </div>
    </section>

    <div
      id="timeline-main"
      ref="timelineMain"
      class="-mt-[100vh] w-full"
      :style="{ height: trackHeight }"
    />
  </div>
</template>
