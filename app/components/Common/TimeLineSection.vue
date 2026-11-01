<script setup>
import lilySrc from '../../assets/image/timeline/lily.png'

// 與 TimeLine / Figma 1163×756 同一套座標
const AXIS_X = 361 / 1163
const AXIS_Y = 369 / 756

const YEARS = [
  { y: 2015, x: (744 + 14.5) / 1163, top: 136 / 756 },
  { y: 2016, x: (826 + 14.5) / 1163, top: 136 / 756 },
  { y: 2017, x: (908 + 14.5) / 1163, top: 136 / 756 },
  { y: 2018, x: (990 + 14.5) / 1163, top: 136 / 756 },
  { y: 2019, x: (1072 + 14.5) / 1163, top: 136 / 756 },
  { y: 2020, x: (908 + 14.5) / 1163, top: 176 / 756 },
  { y: 2021, x: (990 + 14.5) / 1163, top: 176 / 756 },
  { y: 2022, x: (1072 + 14.5) / 1163, top: 176 / 756 },
  { y: 2023, x: (744 + 14.5) / 1163, top: 216 / 756 },
  { y: 2024, x: (826 + 14.5) / 1163, top: 216 / 756 },
  { y: 2025, x: (908 + 14.5) / 1163, top: 216 / 756 },
  { y: 2026, x: (990 + 14.5) / 1163, top: 216 / 756 },
]

/** 設計稿裡中／韓對照；其餘由 title 的「 · 」切開 */
const FOCUS_COPY = {
  'NERDULT · 每首歌詞都像我的故事': {
    brand: 'NERDULT',
    zh: '每首歌詞都像我的故事',
    ko: '모든 노래\n가사가 내 이야기 같다',
  },
}

const rail = ref(null)
const focusW = ref(344)
const focusH = ref(170)
const active = ref(null)

function px(n, base = 1163) {
  return `calc(${n} / ${base} * 100cqw)`
}

function parseFocus(item) {
  if (!item) {
    return { brand: '', zh: '', ko: '', year: '', day: '', yearNum: null }
  }

  const known = FOCUS_COPY[item.title]
  let brand = known?.brand ?? ''
  let zh = known?.zh ?? ''
  // 設計稿右側為韓文對照；尚無對照時先用 description，避免切換後空白
  let ko = known?.ko ?? item.description ?? ''

  if (!known) {
    const parts = String(item.title || '').split(' · ').map(s => s.trim()).filter(Boolean)
    brand = parts[0] || item.title || ''
    zh = parts.slice(1).join(' · ')
  }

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
    day = ''
    yearNum = Number(raw)
  }

  return { brand, zh, ko, year, day, yearNum }
}

const copy = computed(() => parseFocus(active.value))

const captionStyle = computed(() => ({
  left: `calc(${AXIS_X * 100}% + ${58 / 344 * focusW.value}px)`,
  top: `calc(${AXIS_Y * 100}% + ${113 / 170 * focusH.value}px)`,
  fontSize: px(24),
  width: px(240),
}))

const dateYearStyle = computed(() => ({
  left: `${(38 + 214 / 2) / 1163 * 100}%`,
  top: `calc(${AXIS_Y * 100}% + ${235 / 170 * focusH.value}px)`,
  fontSize: px(96),
  width: px(214),
}))

const dateDayStyle = computed(() => ({
  left: `${(280 + 241 / 2) / 1163 * 100}%`,
  top: `calc(${AXIS_Y * 100}% + ${235 / 170 * focusH.value}px)`,
  fontSize: px(96),
  width: px(241),
}))

const koreanStyle = computed(() => ({
  left: `${810 / 1163 * 100}%`,
  top: `calc(${AXIS_Y * 100}% + ${253 / 170 * focusH.value}px)`,
  fontSize: px(36),
  width: px(329),
}))

function onFocus(payload) {
  active.value = payload.item
  focusW.value = payload.layout.focusW
  focusH.value = payload.layout.focusH
}

function selectYear(year) {
  rail.value?.goYear(year)
}
</script>

<template>
  <section
    id="timeline"
    class="relative h-screen w-full overflow-hidden bg-white text-black [container-type:size]"
    style="font-family: 'Helvetica Neue', Helvetica, Arial, 'Noto Sans TC', sans-serif"
  >
    <div
      class="pointer-events-none absolute inset-0 mix-blend-darken opacity-50"
      aria-hidden="true"
      style="background-image: url('/assets/paper-grain.svg'); background-size: 180px 180px"
    />

    <div
      class="pointer-events-none absolute left-0 top-[-0.8%] h-[50.8%] w-[20.2%] opacity-[0.16]"
      aria-hidden="true"
    >
      <img
        :src="lilySrc"
        alt=""
        class="size-full object-cover object-bottom opacity-[0.43]"
        draggable="false"
      >
    </div>

    <div class="pointer-events-none absolute inset-0 z-20">
      <!-- Marks of 11 years：設計稿三個獨立置中字塊 -->
      <p
        class="absolute -translate-x-1/2 whitespace-nowrap text-center font-normal leading-none"
        :style="{ left: `${146 / 1163 * 100}%`, top: `${109 / 756 * 100}%`, fontSize: px(48) }"
      >
        Marks of
      </p>
      <p
        class="absolute -translate-x-1/2 whitespace-nowrap text-center font-normal leading-none"
        :style="{ left: `${288 / 1163 * 100}%`, top: `${109 / 756 * 100}%`, fontSize: px(48) }"
      >
        11
      </p>
      <p
        class="absolute -translate-x-1/2 whitespace-nowrap text-center font-normal leading-none"
        :style="{ left: `${386 / 1163 * 100}%`, top: `${106 / 756 * 100}%`, fontSize: px(48) }"
      >
        years
      </p>

      <nav
        class="pointer-events-auto absolute flex items-center font-light"
        :style="{ left: `${57 / 1163 * 100}%`, top: `${176 / 756 * 100}%`, fontSize: px(20), gap: px(42) }"
        aria-label="時間軸檢視"
      >
        <a
          v-for="label in ['List', 'Overview']"
          :key="label"
          href="#timeline"
          class="inline-flex items-center transition-opacity hover:opacity-60"
          :style="{ gap: px(11) }"
        >
          <span class="shrink-0 bg-black" :style="{ width: px(6), height: px(6) }" aria-hidden="true" />
          <span>{{ label }}</span>
        </a>
      </nav>

      <div class="contents" aria-label="年份">
        <button
          v-for="item in YEARS"
          :key="item.y"
          type="button"
          class="pointer-events-auto absolute -translate-x-1/2 font-light leading-none transition-opacity hover:opacity-60"
          :style="{ left: `${item.x * 100}%`, top: `${item.top * 100}%`, fontSize: px(13) }"
          @click="selectYear(item.y)"
        >
          <span class="relative inline-block">
            {{ item.y }}
            <span
              v-if="copy.yearNum === item.y"
              class="absolute left-1/2 top-[calc(100%+4px)] block -translate-x-1/2 bg-black"
              :style="{ width: px(26.5), height: '1px' }"
              aria-hidden="true"
            />
          </span>
        </button>
      </div>

      <!-- 焦點說明：跟著軌道切換 -->
      <div
        class="absolute font-light leading-normal"
        :style="captionStyle"
      >
        <p class="font-normal">{{ copy.brand }}</p>
        <p v-if="copy.zh" class="font-medium">{{ copy.zh }}</p>
      </div>

      <div
        class="absolute -translate-x-1/2 text-center font-normal leading-none tracking-[-0.02em]"
        :style="dateYearStyle"
      >
        <AtomDecoRollingCount :value="copy.year" :duration="0.6" />
      </div>
      <div
        v-if="copy.day"
        class="absolute -translate-x-1/2 text-center font-normal leading-none tracking-[-0.02em]"
        :style="dateDayStyle"
      >
        <AtomDecoRollingCount :value="copy.day" :duration="0.6" />
      </div>

      <p
        v-if="copy.ko"
        class="absolute whitespace-pre-line font-medium leading-normal"
        :lang="/[\uAC00-\uD7A3]/.test(copy.ko) ? 'ko' : undefined"
        :style="koreanStyle"
      >{{ copy.ko }}</p>
    </div>

    <div class="absolute inset-0 z-10">
      <CommonTimeLine ref="rail" @focus="onFocus" />
    </div>
  </section>
</template>
