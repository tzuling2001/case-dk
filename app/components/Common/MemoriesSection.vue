<script setup>
import chevronSrc from '../../assets/image/memories/scroll-chevron.svg'

const props = defineProps({
  // 資料來源資料表，欄位跟 covers 不同時用 mapItem 轉換
  table: { type: String, default: 'covers' },
  select: { type: String, default: 'id, date, title, original, video_id, thumb, url' },
  // (row) => { id, date, title, original, image, url }；省略則比照 covers 的轉換方式
  mapItem: { type: Function, default: null },
  // 標題固定字詞；省略則讀 site_settings 的 memories.title
  titleWords: { type: Array, default: null },
  sectionId: { type: String, default: 'home' },
})

const { $gsap: gsap, $ScrollTrigger: ScrollTrigger } = useNuxtApp()

const supabase = useSupabase()
const { settings } = useSiteSettings()
const copy = computed(() => settings.value.memories || {})
const titleWords = computed(() => props.titleWords
  ?? String(copy.value.title || '').trim().split(/\s+/).filter(Boolean).slice(0, 4))

function defaultMapItem(c) {
  return {
    id: c.id,
    date: String(c.date || '').replace(/-/g, '.'),
    title: c.title,
    original: String(c.original || '').split('·')[0].trim(),
    image: c.thumb || (c.video_id ? `https://i.ytimg.com/vi/${c.video_id}/hqdefault.jpg` : ''),
    url: c.url || (c.video_id ? `https://www.youtube.com/watch?v=${c.video_id}` : '#'),
  }
}

const { data: rows } = useAsyncData(
  `memories-grid-${props.table}`,
  async () => {
    const { data, error } = await supabase
      .from(props.table)
      .select(props.select)
      .order('date', { ascending: false })
    if (error) throw error
    return data || []
  },
  { default: () => [] },
)

const items = computed(() => rows.value.map(props.mapItem || defaultMapItem))

const section = ref(null)
const grid = ref(null)

// 底部列：捲動中下藏，停穩後再上移顯示
// 門檻要夠大、idle 要長過 transition，避免觸控板慣性造成一直跳
const SCROLL_DELTA = 40
const IDLE_MS = 720
const chromeVisible = ref(true)
let lastY = 0
let idleTimer = 0
let scrollRaf = 0

function setChromeVisible(next) {
  if (chromeVisible.value === next) return
  chromeVisible.value = next
}

function sampleScroll() {
  scrollRaf = 0
  const y = window.scrollY
  const delta = Math.abs(y - lastY)
  if (delta < SCROLL_DELTA) return

  lastY = y
  setChromeVisible(false)
  window.clearTimeout(idleTimer)
  idleTimer = window.setTimeout(() => {
    lastY = window.scrollY
    setChromeVisible(true)
  }, IDLE_MS)
}

function onWindowScroll() {
  if (scrollRaf) return
  scrollRaf = window.requestAnimationFrame(sampleScroll)
}

function onScrollClick() {
  window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' })
}

let ctx

function setupMotion() {
  ctx?.revert()
  ctx = null

  const root = section.value
  const gridEl = grid.value
  if (!root || !gridEl || !items.value.length) return

  ctx = gsap.context(() => {
    const cards = gridEl.querySelectorAll('[data-memory-card]')
    gsap.set(cards, { opacity: 0, y: 20 })

    ScrollTrigger.batch(cards, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      },
    })

    // 欄縫線：由上往下長；只錯開 start，end 對齊內容底，避免滾到底仍長不滿
    const lines = [...gridEl.querySelectorAll('[data-gutter-line]')]
      .filter(line => getComputedStyle(line).display !== 'none')

    lines.forEach((line, i) => {
      const lag = i * 140
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: gridEl,
            start: `top+=${lag} 80%`,
            end: 'bottom bottom',
            scrub: 0.45,
          },
        },
      )
    })
  }, root)
}

onMounted(async () => {
  lastY = window.scrollY
  window.addEventListener('scroll', onWindowScroll, { passive: true })
  await nextTick()
  setupMotion()
})

watch(items, async () => {
  await nextTick()
  setupMotion()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onWindowScroll)
  window.clearTimeout(idleTimer)
  if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
  ctx?.revert()
  ctx = null
})
</script>

<template>
  <section
    :id="sectionId"
    ref="section"
    class="relative min-h-screen bg-white font-helvetica text-black"
  >
    <!-- sticky 視窗層：捲動中下藏、停穩上移；段尾隨內容離開，不另留空白 -->
    <div
      class="pointer-events-none fixed inset-x-0 bottom-0 z-30 w-full pt-16 transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none"
      :class="chromeVisible ? 'translate-y-0' : 'translate-y-full'"
      style="background: linear-gradient(to top, #fff 0%, rgba(255,255,255,0.92) 45%, rgba(255,255,255,0.55) 72%, rgba(255,255,255,0) 100%)"
    >
      <div
        class="flex items-center justify-between px-6 pb-10 font-helvetica font-light text-xs text-black md:px-[4.9%] md:pb-12 md:text-sm"
      >
        <p>Dokyeom Archive</p>
        <button
          type="button"
          class="pointer-events-auto relative flex h-8 w-[104px] items-center justify-center rounded-full border border-black text-xl leading-none md:h-[37px] md:w-[123px] md:text-2xl"
          @click="onScrollClick"
        >
          Scroll
          <img
            :src="chevronSrc"
            alt=""
            width="18"
            height="6"
            class="absolute left-1/2 top-full mt-[17px] -translate-x-1/2"
            draggable="false"
          >
        </button>
        <p>1997.02.18</p>
      </div>
    </div>

    <div class="relative z-10 mx-auto pb-28 pt-28">
      <div
        ref="grid"
        class="relative grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      >
        <!-- 欄縫：高度跟內容走，不另外撐高 -->
        <div
          class="pointer-events-none absolute inset-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          aria-hidden="true"
        >
          <div class="relative">
            <span
              data-gutter-line
              class="absolute right-0 top-0 h-full w-px origin-top bg-black"
            />
          </div>
          <div class="relative">
            <span
              data-gutter-line
              class="absolute right-0 top-0 h-full w-px origin-top bg-black max-md:hidden"
            />
          </div>
          <div class="relative hidden md:block">
            <span
              data-gutter-line
              class="absolute right-0 top-0 h-full w-px origin-top bg-black max-lg:hidden"
            />
          </div>
          <div class="hidden lg:block" />
        </div>

        <h1
          class="col-span-2 mb-10 grid grid-cols-2 text-[clamp(32px,4vw,48px)] font-normal leading-none md:col-span-3 md:grid-cols-3 lg:col-span-4 lg:grid-cols-4"
        >
          <span
            v-for="(word, index) in titleWords"
            :key="index"
            class="px-4"
          >{{ word }}</span>
        </h1>

        <article
          v-for="item in items"
          :key="item.id"
          data-memory-card
          class="min-w-0 px-4 pb-12 will-change-transform"
        >
          <p class="mb-1.5 text-xs leading-none">{{ item.date }}</p>
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="block aspect-[264/147] overflow-hidden bg-neutral-200 transition-opacity hover:opacity-80"
          >
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.title"
              class="size-full object-cover"
              loading="lazy"
              referrerpolicy="no-referrer"
              draggable="false"
            >
          </a>
          <div class="mt-1.5 flex justify-between gap-2 text-[11px] font-thin leading-none">
            <span class="min-w-0 truncate">{{ item.title }}</span>
            <span class="shrink-0 text-right">{{ item.original }}</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
