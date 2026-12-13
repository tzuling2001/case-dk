<script setup>
const emit = defineEmits(['ready'])

/** 時間軸 scrub 總距離（視窗高倍數，不含 sticky 本身那一屏） */
const TIMELINE_SCROLL = 5

const EMPTY_COPY = { brand: '', zh: '', ko: '', year: '', day: '', yearNum: null }

const { settings } = useSiteSettings()
const { $ScrollTrigger: ScrollTrigger } = useNuxtApp()

const rail = ref(null)
const timelineMain = ref(null)
const timelineMainHeight = ref('100vh')
const active = ref(null)

let scrollTrigger = null

const timeline = computed(() => settings.value.timeline || {})
const marks = computed(() => timeline.value.marks || {})
const views = computed(() => timeline.value.views || [])
const years = computed(() => timeline.value.years || [])
const skipTo = computed(() => timeline.value.skipTo || '')

const copy = computed(() => {
  const item = active.value
  if (!item) return EMPTY_COPY

  const parts = String(item.title || '').split(' · ').map(s => s.trim()).filter(Boolean)
  const brand = parts[0] || item.title || ''
  const zh = parts.slice(1).join(' · ')
  const ko = item.description || ''

  const raw = String(item.date || '')
  let year = ''
  let day = ''
  let yearNum = null
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-')
    year = y
    day = `${m}.${d}`
    yearNum = Number(y)
  }
  else if (/^\d{4}$/.test(raw)) {
    year = raw
    yearNum = Number(raw)
  }

  return { brand, zh, ko, year, day, yearNum }
})

function onFocus(payload) {
  active.value = payload.item
}

function scrollToIndex(index) {
  if (index < 0 || !scrollTrigger) return

  const max = Math.max((rail.value?.itemCount || 1) - 1, 1)
  const top = scrollTrigger.start + (index / max) * (scrollTrigger.end - scrollTrigger.start)
  window.scrollTo({ top, behavior: 'smooth' })
}

function selectYear(year) {
  scrollToIndex(rail.value?.indexOfYear(year) ?? -1)
}

function selectSkipTo() {
  if (!skipTo.value) return
  scrollToIndex(rail.value?.indexOfId(skipTo.value) ?? -1)
}

async function onReady(count) {
  scrollTrigger?.kill()

  timelineMainHeight.value = `${window.innerHeight * (1 + TIMELINE_SCROLL)}px`
  await nextTick()

  scrollTrigger = ScrollTrigger.create({
    trigger: timelineMain.value,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: self => rail.value?.setProgress(self.progress),
  })

  emit('ready', count)
  ScrollTrigger.refresh()
}

onBeforeUnmount(() => {
  scrollTrigger?.kill()
})
</script>

<template>
  <div class="relative w-full">
    <section
      id="timeline"
      class="sticky top-0 h-screen w-full overflow-hidden bg-white font-helvetica text-black"
    >
      <CommonTimeLine
        ref="rail"
        @focus="onFocus"
        @ready="onReady"
      />

      <!-- HUD：標題 / 檢視切換 / 年份表 / 焦點日期與韓文 -->
      <div class="pointer-events-none absolute inset-0 z-25 flex flex-col justify-between pt-[72px] px-10 md:px-14">
        <div class="flex items-start justify-between gap-8">
          <div class="flex flex-col gap-5">
            <button
              type="button"
              class="pointer-events-auto text-left transition-opacity hover:opacity-60 disabled:pointer-events-none disabled:opacity-100"
              :disabled="!skipTo"
              :aria-label="skipTo ? '跳到指定里程碑' : undefined"
              @click="selectSkipTo"
            >
              <CommonMarksOfYears
                :prefix="marks.prefix"
                :years="marks.count"
                :suffix="marks.suffix"
              />
            </button>

            <nav
              class="pointer-events-auto flex items-center gap-8 text-lg font-light"
              aria-label="時間軸檢視"
            >
              <a
                v-for="label in views"
                :key="label"
                href="#timeline"
                class="inline-flex items-center gap-2.5 transition-opacity hover:opacity-60"
              >
                <span class="size-1.5 shrink-0 bg-black" aria-hidden="true" />
                <span>{{ label }}</span>
              </a>
            </nav>
          </div>

          <CommonYearGrid
            :years="years"
            :active-year="copy.yearNum"
            @select="selectYear"
          />
        </div>

        <div class="flex h-[150px] items-center justify-between gap-8 py-4">
          <div class="flex items-center gap-1 text-[96px] font-medium">
            <AtomDecoRollingCount :value="copy.year" :duration="0.6" />
            <p>.</p>
            <AtomDecoRollingCount :value="copy.day" :duration="0.6" />
          </div>

          <div v-if="copy.ko" class="max-w-[560px]">
            <AtomDecoHoverMarqueeText
              :text="copy.ko"
              :lines="2"
              :speed="48"
              :return-duration="1.1"
              class="w-full whitespace-pre-line font-medium md:text-4xl"
            />
          </div>
        </div>
      </div>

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
    </section>

    <div
      id="timeline-main"
      ref="timelineMain"
      class="w-full"
      :style="{ height: timelineMainHeight }"
    />
  </div>
</template>
