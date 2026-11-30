<script setup>
const EMPTY_COPY = { brand: '', zh: '', ko: '', year: '', day: '', yearNum: null }

const { settings } = useSiteSettings()

const rail = ref(null)
const active = ref(null)

const timeline = computed(() => settings.value.timeline || {})
const marks = computed(() => timeline.value.marks || {})
const views = computed(() => timeline.value.views || [])
const years = computed(() => timeline.value.years || [])

const copy = computed(() => {
  const item = active.value
  if (!item) return EMPTY_COPY

  // title 以「 · 」切成品牌與中文說明
  const parts = String(item.title || '').split(' · ').map(s => s.trim()).filter(Boolean)
  const brand = parts[0] || item.title || ''
  const zh = parts.slice(1).join(' · ')
  // 設計稿右側為韓文對照（milestones.ko_text）；尚無對照時先用 description，避免切換後空白
  const ko = item.koText || item.description || ''

  const raw = String(item.date || '')
  let year = ''
  let day = ''
  let yearNum = null
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-')
    year = y
    day = `${m}.${d}`
    yearNum = Number(y)
  } else if (/^\d{4}$/.test(raw)) {
    year = raw
    yearNum = Number(raw)
  }

  return { brand, zh, ko, year, day, yearNum }
})

const onFocus = (payload) => {
  active.value = payload.item
}

const selectYear = (year) => {
  rail.value?.goYear(year)
}
</script>

<template>
  <section
    id="timeline"
    class="relative h-screen w-full overflow-hidden bg-white font-helvetica text-black"
  >
    <!-- 上方：標題、檢視切換與年份表 -->
    <div class="pointer-events-none absolute inset-0 z-25 flex flex-col justify-between pt-[72px] px-10 md:px-14">
      <!-- 上方：標題、檢視切換與年份表 -->
      <div class="flex items-start justify-between gap-8">
        <div class="flex flex-col gap-5">
          <CommonMarksOfYears
            :prefix="marks.prefix"
            :years="marks.count"
            :suffix="marks.suffix"
          />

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

      <!-- 下方：焦點說明、日期與韓文對照 -->
      <div class="flex items-center justify-between gap-8 h-[150px] py-4">
        <!-- current item year -->
        <div class="flex items-center gap-1 font-medium text-[96px]">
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
            class="w-full font-medium whitespace-pre-line md:text-4xl"
          />
        </div>
      </div>
    </div>

    <!-- 背景：線段 , focus marker-->
    <div class="pointer-events-none absolute inset-0 z-25">
      <div class="absolute inset-y-0 left-[31%] w-px bg-black/15"></div>
      <div class="absolute left-[30.7%] top-[65%] h-[160px] z-50 flex items-center gap-3">
        <span class="block size-2.5 shrink-0 bg-black" aria-hidden="true"></span>
        <div class="text-xl font-light leading-normal md:text-2xl">
          <p class="font-normal">{{ copy.brand }}</p>
          <p v-if="copy.zh" class="font-medium">{{ copy.zh }}</p>
        </div>
      </div>
    </div>

    <!-- timeline container -->
    <CommonTimeLine ref="rail" @focus="onFocus" />
  </section>
</template>
