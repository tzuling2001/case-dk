<script setup>
/**
 * 首頁 Hero：滿版影片 → 縮成卡片 → 卡片列往上捲 → 最後一張放大成滿版＋退伍倒數
 * 版面與每個進度的畫面由 utils/hero.js 的純函式計算；這裡只處理 DOM、播放與捲動
 * 設計稿：Figma「給TZ」25:76 → 25:1129 → 25:1237 → 25:117
 */
import homeData from '../../assets/data/home.json'

const { hero } = homeData
const { app } = useRuntimeConfig()
const videos = useHomeVideos()
const asset = (path) => withBase(app.baseURL, path)

const sectionRef = ref(null)
const stageRef = ref(null)
const titleStartRef = ref(null)
const titleEndRef = ref(null)
const bottomBarRef = ref(null)

const { progress, inView } = useScrollProgress(sectionRef)
const stageSize = useElementSize(stageRef)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const stacked = useMediaQuery(STACKED_LAYOUT_QUERY)
const md = useMediaQuery(MD_QUERY)
const now = useNow()

// 第一張固定是背景影片，其餘為 JSON 設定的卡片：type 為 video 時播影片（網址來自後台，slot 對應位置），否則為圖片
const imageCards = computed(() =>
  hero.cards.map((card) => (card.slot ? { ...card, ...videos.value[card.slot] } : card)),
)
const isVideoCard = (card) => card.type === 'video'
const cardCount = hero.cards.length + 1
const lastIndex = cardCount - 1

// 減少動態效果時不做連續動畫，只在開場與最後畫面之間切換
const effectiveProgress = computed(() => {
  if (!reducedMotion.value) return progress.value
  return progress.value < 0.5 ? 0 : 1
})

// 標題與底部列相對於舞台的位置，給卡片避開；它們只隨舞台尺寸與版型（media query）改變
const boxOf = (element) => ({
  top: element.offsetTop,
  right: element.offsetLeft + element.offsetWidth,
  bottom: element.offsetTop + element.offsetHeight,
  left: element.offsetLeft,
})

const chrome = ref(null)

const measureChrome = () => {
  const elements = [titleStartRef.value, titleEndRef.value, bottomBarRef.value]
  if (!stageSize.value.width || elements.some((element) => !element)) return
  const [titleStart, titleEnd, bottomBar] = elements.map(boxOf)
  chrome.value = { titleStart, titleEnd, bottomBar }
}

watch([stageSize, stacked, md], measureChrome, { flush: 'post' })

const frame = computed(() =>
  heroFrame(
    effectiveProgress.value,
    heroLayout(stageSize.value, { stacked: stacked.value, md: md.value, chrome: chrome.value }),
    cardCount,
  ),
)

// 掛載前量不到舞台尺寸：影片先滿版、其他卡片隱藏，與 progress 0 的畫面一致
const cardStyle = (index) => {
  const { rect, zIndex } = frame.value.cards[index]
  if (stageSize.value.width) return { ...rectStyle(rect), zIndex }
  return index === 0 ? { inset: 0, zIndex } : { display: 'none' }
}

const countdownTarget = Date.parse(hero.countdown.target)
// 只顯示到分鐘：剩餘分鐘數沒變時 countdown 不會重算，避免每秒重繪整個 Hero
const remainingMinutes = computed(() =>
  Math.max(0, Math.floor((countdownTarget - now.value) / 60_000)),
)
const countdown = computed(() =>
  diffParts(countdownTarget - remainingMinutes.value * 60_000, countdownTarget),
)

// 影片只在看得到時播放；被最後一張卡片蓋住或捲離畫面就暫停
const shouldPlay = computed(
  () => inView.value && !reducedMotion.value && frame.value.videoVisible,
)

// 卡片影片：Hero 在畫面內就播放，捲離畫面就暫停
const shouldPlayCards = computed(() => inView.value && !reducedMotion.value)

const scrollPastHero = () => {
  const { bottom } = sectionRef.value.getBoundingClientRect()
  window.scrollTo({
    top: window.scrollY + bottom,
    behavior: reducedMotion.value ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <section
    id="home"
    ref="sectionRef"
    aria-label="Until the Lilies Bloom"
    class="relative"
    :class="reducedMotion ? 'h-[200vh]' : 'h-[300vh] md:h-[400vh]'"
  >
    <div
      ref="stageRef"
      class="sticky top-0 h-svh overflow-hidden bg-white font-helvetica font-light"
    >
      <!-- 卡片列：第一張是背景影片；包在 z-0 容器裡，卡片再多 z-index 也不會蓋過文字層 -->
      <div class="absolute inset-0 z-0">
        <div
          class="absolute left-0 top-0 overflow-hidden will-change-transform"
          :style="cardStyle(0)"
        >
          <CommonBackgroundVideo v-bind="videos.hero" :playing="shouldPlay" />
          <div
            class="absolute inset-0 bg-ink/[.34] mix-blend-darken"
            :style="{ opacity: frame.videoOverlay }"
          />
          <div
            v-if="lastIndex === 0"
            class="absolute inset-0 bg-ink/[.68] mix-blend-darken"
            :style="{ opacity: frame.lastOverlay }"
          />
        </div>

        <div
          v-for="(card, index) in imageCards"
          :key="card.slot || card.src"
          class="absolute left-0 top-0 overflow-hidden will-change-transform"
          :style="cardStyle(index + 1)"
        >
          <CommonBackgroundVideo
            v-if="isVideoCard(card)"
            :webm="card.webm"
            :mp4="card.mp4"
            :poster="card.poster"
            :playing="shouldPlayCards"
          />
          <img v-else :src="asset(card.src)" :alt="card.alt" class="size-full object-cover" decoding="async">
          <div
            v-if="index + 1 === lastIndex"
            class="absolute inset-0 bg-ink/[.68] mix-blend-darken"
            :style="{ opacity: frame.lastOverlay }"
          />
        </div>
      </div>

      <!-- 文字層：一律畫成白色，再依進度用 invert 轉黑（含白色 SVG 底線與箭頭） -->
      <div
        class="pointer-events-none absolute inset-0 z-10 text-white"
        :style="{ filter: `invert(${frame.ink})` }"
      >
        <span
          class="absolute left-[2.5%] top-[54.2%] hidden size-1 bg-white md:landscape:block"
          :style="{ opacity: frame.dot }"
          aria-hidden="true"
        />

        <h1 :style="fadeStyle(frame.chrome)">
          <span
            ref="titleStartRef"
            class="absolute left-6 top-[16%] inline-block text-[clamp(28px,3.44vw,40px)] leading-[1.2] md:left-[4.9%] landscape:top-[51%]"
          >
            {{ hero.title.start }}
            <img
              :src="asset('/assets/hero/underline-left.svg')"
              alt=""
              width="232"
              height="1"
              class="mt-[clamp(8px,1.03vw,12px)] block h-px w-full"
            >
          </span>
          <span
            ref="titleEndRef"
            class="absolute right-6 top-[74%] inline-block text-[clamp(28px,3.44vw,40px)] leading-[1.2] md:right-[4.9%] landscape:top-[51%]"
          >
            {{ hero.title.end }}
            <img
              :src="asset('/assets/hero/underline-right.svg')"
              alt=""
              width="106"
              height="1"
              class="mt-[clamp(8px,1.03vw,12px)] block h-px w-full"
            >
          </span>
        </h1>

        <div
          class="absolute inset-0 flex items-center justify-center px-6"
          :style="fadeStyle(frame.countdown)"
        >
          <CommonHeroCountdown
            :parts="countdown"
            :label="hero.countdown.label"
            :divider-src="asset('/assets/hero/countdown-divider.svg')"
          />
        </div>

        <div
          ref="bottomBarRef"
          class="absolute inset-x-6 bottom-[52px] flex items-center justify-between text-xs md:inset-x-[4.9%] md:bottom-[6.5%] md:text-sm"
        >
          <p>{{ hero.archive }}</p>
          <button
            type="button"
            class="pointer-events-auto relative flex h-8 w-[104px] items-center justify-center rounded-full border border-white text-xl leading-none md:h-[37px] md:w-[123px] md:text-2xl"
            :style="fadeStyle(frame.chrome)"
            @click="scrollPastHero"
          >
            {{ hero.scrollLabel }}
            <img
              :src="asset('/assets/hero/scroll-arrow.svg')"
              alt=""
              width="18"
              height="6"
              class="absolute left-1/2 top-full mt-[17px] -translate-x-1/2"
            >
          </button>
          <p>{{ hero.birthday }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
