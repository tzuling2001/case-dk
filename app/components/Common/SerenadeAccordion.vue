<script setup>
/**
 * 首頁 DxS《소야곡》：左側分類手風琴，桌面 hover 集數切換封面、點擊在右欄播放
 * 手機（768px 以下，Figma 206:3、208:366）：點集數後該列反白，播放器移到該列下方直接播放；再點一次停止
 * 分類來自 Supabase 的 serenade_categories（固定 id），集數來自 serenade_episodes（category_id 外鍵）；
 * 分組換算由 utils/serenade.js 的純函式處理，沒有集數的分類不會出現在前台
 * 封面 hover 切換 + 點擊播放的邏輯比照 SerenadeEpisodeCard.vue
 * 設計稿：Figma「001」25:560（預設）、25:597（展開）
 */
const { app } = useRuntimeConfig()
const asset = (path) => withBase(app.baseURL, path)

const { $gsap: gsap } = useNuxtApp()

const supabase = useSupabase()

const { data: categoryRows } = useAsyncData(
  'serenade-categories',
  async () => {
    const { data, error } = await supabase
      .from('serenade_categories')
      .select('id, title')
      .order('sort_order', { ascending: true })
    if (error) throw error
    return data || []
  },
  { default: () => [] },
)

const { data: episodeRows } = useAsyncData(
  'serenade-episodes',
  async () => {
    const { data, error } = await supabase
      .from('serenade_episodes')
      .select('category_id, date, title, url, thumb, platform, sort_order')
      .order('category_id', { ascending: true })
      .order('sort_order', { ascending: true })
      .order('date', { ascending: true })
    if (error) throw error
    return data || []
  },
  { default: () => [] },
)

const categories = computed(() => serenadeCategories(categoryRows.value, episodeRows.value))

// 一次只展開一個分類；-1 為全部收合
const openIndex = ref(0)
// 目前 hover／focus 中的集數（用 url 當 key）
const hoveredEpisodeUrl = ref('')
// 目前點擊播放中的集數
const playingEpisodeUrl = ref('')
const coverFaded = ref(false)

const previewClip = ref(null)
let revealId = 0

// 手風琴整個離開可視範圍（捲動滑走）時停止播放影片
const rootEl = ref(null)
let visibilityObserver = null

const openCategory = computed(() => categories.value[openIndex.value] ?? null)

// 手機的播放器只有一個，用 Teleport 移到選中那一列下方；還沒點選時停在第一集，只顯示封面
// 停止播放後仍留在最後點的那一集，版面才不會跳動
const selectedEpisodeUrl = ref('')
const isMobile = useMediaQuery('(max-width: 767.98px)')
const slotId = (categoryIndex, episodeIndex) => `serenade-slot-${categoryIndex}-${episodeIndex}`
const mobileIndex = computed(() => {
  const episodes = openCategory.value?.episodes ?? []
  const selected = episodes.findIndex(ep => ep.url === selectedEpisodeUrl.value)
  return episodes.length ? Math.max(selected, 0) : -1
})
const mobileEpisode = computed(() => openCategory.value?.episodes[mobileIndex.value] ?? null)
const mobileSlot = computed(() =>
  isMobile.value && mobileEpisode.value ? `#${slotId(openIndex.value, mobileIndex.value)}` : null,
)

const playingEpisode = computed(
  () => openCategory.value?.episodes.find(ep => ep.url === playingEpisodeUrl.value) || null,
)

const baseSrc = ref('')
const nextSrc = ref('')

const showCovers = computed(() => {
  if (!coverFaded.value) return true
  return Boolean(hoveredEpisodeUrl.value && hoveredEpisodeUrl.value !== playingEpisodeUrl.value)
})

// 依 episode.platform（後台選定）組出 YouTube 的內嵌播放網址；Spotify 改用官方 IFrame API（見下）
const playingSrc = computed(() => toEmbedSrc(playingEpisode.value))
// Spotify 的 iframe 跨網域、樣式不可控，改用官方建議的固定高度（352），不要硬塞進影片比例框
const isSpotify = computed(() => playingEpisode.value?.platform === 'spotify')

// Spotify 的 iframe 跨網域，src 無法用 autoplay 參數；要點擊後自動播放只能用官方 Embed IFrame API 的 controller.play()
const spotifyContainer = ref(null)
let spotifyController = null
let spotifyApiPromise = null

function loadSpotifyIframeApi() {
  if (spotifyApiPromise) return spotifyApiPromise
  spotifyApiPromise = new Promise((resolve) => {
    window.onSpotifyIframeApiReady = (IFrameAPI) => resolve(IFrameAPI)
    const script = document.createElement('script')
    script.src = 'https://open.spotify.com/embed/iframe-api/v1'
    script.async = true
    document.head.appendChild(script)
  })
  return spotifyApiPromise
}

function destroySpotifyController() {
  spotifyController?.destroy()
  spotifyController = null
  spotifyContainer.value?.replaceChildren()
}

async function mountSpotify(uri) {
  if (!uri) return
  const IFrameAPI = await loadSpotifyIframeApi()
  // 載入 API 期間可能已經換成別集
  if (spotifyUri(playingEpisode.value?.url) !== uri) return
  // 手機換集時播放器會移到別的位置，搬動 iframe 會讓它重新載入、controller 失效，所以重建
  if (isMobile.value) destroySpotifyController()
  if (spotifyController) {
    spotifyController.loadUri(uri)
    spotifyController.play()
    return
  }
  await nextTick()
  if (!spotifyContainer.value) return
  // API 會用 iframe 取代傳入的元素，所以給它一個用完即丟的子元素
  const host = document.createElement('div')
  spotifyContainer.value.replaceChildren(host)
  IFrameAPI.createController(host, { uri, width: '100%', height: '352' }, (controller) => {
    spotifyController = controller
    controller.play()
    coverFaded.value = true
  })
}

watch(playingEpisode, (episode) => {
  if (episode?.platform === 'spotify') {
    mountSpotify(spotifyUri(episode.url))
  }
  else {
    destroySpotifyController()
  }
})

function revealIncoming(src) {
  if (!src || (nextSrc.value || baseSrc.value) === src) return

  const el = previewClip.value
  const token = ++revealId
  if (!el || !gsap) {
    baseSrc.value = src
    return
  }

  gsap.killTweensOf(el)
  if (nextSrc.value && nextSrc.value !== src) baseSrc.value = nextSrc.value
  nextSrc.value = src

  nextTick(() => {
    if (token !== revealId) return
    gsap.fromTo(
      el,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.45,
        ease: 'power2.out',
        onComplete: () => {
          if (token !== revealId) return
          baseSrc.value = src
          nextSrc.value = ''
          gsap.set(el, { clipPath: 'inset(0% 0% 100% 0%)' })
        },
      },
    )
  })
}

function toggle(index) {
  openIndex.value = openIndex.value === index ? -1 : index

  revealId += 1
  hoveredEpisodeUrl.value = ''
  selectedEpisodeUrl.value = ''
  playingEpisodeUrl.value = ''
  coverFaded.value = false
  nextSrc.value = ''
  baseSrc.value = openCategory.value?.episodes[0]?.thumb ?? ''

  if (isMobile.value) revealCategory()
}

// ===============================
// 手機點擊後的定位
// ===============================
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
/** 播放器與螢幕底部至少留的距離 */
const REVEAL_GAP = 16
let revealScrollId = 0

const scrollByY = (delta) => {
  if (!delta) return
  window.scrollBy({ top: delta, behavior: reducedMotion.value ? 'auto' : 'smooth' })
}

/** 從 element 頂端到播放器底端，要完整露出需要捲動多少；上緣依 element 的 scroll-margin-top 避開 Header */
const measureReveal = (element) => {
  const { top } = element.getBoundingClientRect()
  const slot = mobileSlot.value && rootEl.value?.querySelector(mobileSlot.value)
  const minTop = parseFloat(getComputedStyle(element).scrollMarginTop) || 0
  const bottom = slot ? slot.getBoundingClientRect().bottom : top
  return { top, minTop, delta: revealDelta({ top, bottom, minTop, maxBottom: window.innerHeight - REVEAL_GAP }) }
}

// 展開分類時上一個會同時收合，標題會往上移：等動畫結束，看不完整才把標題捲到 Header 下方
async function revealCategory() {
  const id = ++revealScrollId
  if (openIndex.value < 0) return
  await nextTick()
  const panels = [...(rootEl.value?.querySelectorAll('[data-serenade-panel]') ?? [])]
  await Promise.allSettled(panels.flatMap(panel => panel.getAnimations().map(({ finished }) => finished)))

  const heading = rootEl.value?.querySelector(`[aria-controls="${panelId(openIndex.value)}"]`)
  if (id !== revealScrollId || !heading) return
  const { top, minTop, delta } = measureReveal(heading)
  if (delta) scrollByY(top - minTop)
}

function onEpisodeHover(episode) {
  if (isMobile.value) return
  hoveredEpisodeUrl.value = episode.url
  revealIncoming(episode.thumb)
}

function onListLeave() {
  hoveredEpisodeUrl.value = ''
}

function onEpisodeClick(episode, event) {
  if (isMobile.value) return playOnMobile(episode, event?.currentTarget)
  coverFaded.value = false
  playingEpisodeUrl.value = episode.url
}

// 播放器離開上方的列時，下面的內容會往上縮；補回捲動距離，讓剛點的那一列停在原位
async function playOnMobile(episode, row) {
  if (playingEpisodeUrl.value === episode.url) return stopPlayback()

  revealScrollId += 1
  const top = row?.getBoundingClientRect().top
  coverFaded.value = false
  selectedEpisodeUrl.value = episode.url
  playingEpisodeUrl.value = episode.url
  await nextTick()
  if (!row) return
  window.scrollBy({ top: row.getBoundingClientRect().top - top, behavior: 'instant' })
  // 播放器超出螢幕底部時，捲到剛好看得到整個播放器
  scrollByY(measureReveal(row).delta)
}

// 手機封面跟著目前這一集走，不做 hover 的切換動畫
watch([isMobile, mobileEpisode], () => {
  if (!isMobile.value) return
  nextSrc.value = ''
  baseSrc.value = mobileEpisode.value?.thumb ?? ''
})

const panelId = (index) => `serenade-panel-${index}`

function stopPlayback() {
  if (!playingEpisodeUrl.value) return
  playingEpisodeUrl.value = ''
  coverFaded.value = false
}

onMounted(() => {
  if (!rootEl.value || typeof IntersectionObserver === 'undefined') return
  visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) stopPlayback()
    },
  )
  visibilityObserver.observe(rootEl.value)
})

onUnmounted(() => {
  revealId += 1
  if (previewClip.value && gsap) gsap.killTweensOf(previewClip.value)
  visibilityObserver?.disconnect()
  destroySpotifyController()
})
</script>

<template>
  <!--
    Figma（1163×756）：左右內距 57（4.9%，與 Hero、Header 對齊）；標題 top 145；
    清單寬 533、與縮圖間距 42、縮圖 477×265，每個分類列高 68、集數列高 45
  -->
  <section
    ref="rootEl"
    aria-labelledby="serenade-title"
    class="relative w-full isolate flex flex-col font-helvetica font-light text-white"
  >
    <div class="grid w-full grid-cols-1 gap-10 md:grid-cols-12 md:gap-[clamp(24px,3.6vw,42px)]">
      <!-- 左欄：分類清單 -->
      <ul class="flex w-full min-w-0 flex-col gap-2 md:col-span-7 md:gap-4">
        <li
          v-for="(category, index) in categories"
          :key="category.id"
          @pointerleave="onListLeave"
          @focusout="onListLeave"
        >
          <!-- 列高固定整數（設計稿 68），1px 底線才不會落在小數像素上而粗細不一 -->
          <div class="relative flex h-10 items-center pb-2 md:h-[68px] md:pb-[11px]">
            <h3 class="w-full text-xl leading-[1.15] md:text-[clamp(24px,3.1vw,36px)]">
              <!-- after 把點擊範圍撐滿整列（含底線上方的留白） -->
              <button
                type="button"
                class="flex w-full scroll-mt-[calc(theme(spacing.header)+16px)] items-center justify-between gap-4 text-left transition-opacity after:absolute after:inset-0 hover:opacity-70"
                :aria-expanded="openIndex === index"
                :aria-controls="panelId(index)"
                @click="toggle(index)"
              >
                {{ category.title }}
                <img
                  :src="asset('/assets/serenade/arrow.svg')"
                  alt=""
                  width="20"
                  height="10"
                  class="h-auto w-[13px] shrink-0 translate-y-0.5 transition-transform duration-300 motion-reduce:transition-none md:w-5 md:translate-y-1.5"
                  :class="openIndex === index ? 'rotate-180' : ''"
                >
              </button>
            </h3>

            <img
              :src="asset('/assets/serenade/divider.svg')"
              alt=""
              width="534"
              height="1"
              class="absolute inset-x-0 bottom-0 block h-px w-full"
            >
          </div>

          <div
            :id="panelId(index)"
            data-serenade-panel
            class="grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none"
            :class="openIndex === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
            :inert="openIndex !== index"
          >
            <!-- 手機：左右外擴一個容器內距，選中列的底色才能滿版 -->
            <div class="-mx-8 min-h-0 overflow-hidden px-8 md:mx-0 md:px-0">
              <ul class="flex flex-col gap-[11px] pb-5 pt-3 md:gap-[22px] md:pb-8 md:pt-4">
                <li v-for="(episode, episodeIndex) in category.episodes" :key="episode.url">
                  <button
                    type="button"
                    class="-mx-8 flex h-[34px] scroll-mt-[calc(theme(spacing.header)+16px)] w-[calc(100%+4rem)] items-center px-8 text-xl leading-[1.15] transition-colors md:mx-0 md:h-auto md:w-auto md:items-start md:px-0 md:text-[clamp(16px,1.72vw,20px)] md:transition-opacity md:hover:opacity-70"
                    :class="playingEpisodeUrl === episode.url
                      ? 'bg-bgc text-black md:bg-transparent md:text-white md:underline'
                      : 'md:opacity-70'"
                    :aria-label="episode.title"
                    :aria-current="playingEpisodeUrl === episode.url ? 'true' : undefined"
                    @mouseenter="onEpisodeHover(episode)"
                    @focus="onEpisodeHover(episode)"
                    @click="onEpisodeClick(episode, $event)"
                  >
                    <span class="min-w-[174px] shrink-0 pr-3 text-left md:min-w-[clamp(140px,14.96vw,174px)]">{{ category.title }}</span>
                    <span class="truncate md:overflow-visible">#{{ episode.number }}</span>
                  </button>
                  <!-- 手機播放器的位置 -->
                  <div :id="slotId(index, episodeIndex)" class="md:hidden" />
                </li>
              </ul>
            </div>
          </div>
        </li>
      </ul>

      <!-- 播放區：桌面在右欄（hover 換封面、點擊播放）；手機移到選中那一列下方 -->
      <Teleport :to="mobileSlot || 'body'" :disabled="!mobileSlot">
      <div
        class="relative w-full min-w-0 overflow-hidden bg-black/50 md:sticky md:rounded-xl md:top-0 md:mt-20 md:col-span-5 md:block"
        :class="[
          isSpotify ? 'h-[352px]' : 'aspect-[300/163] md:aspect-[15/8]',
          mobileSlot ? 'mb-1 mt-[15px]' : 'hidden md:block',
        ]"
      >
        <iframe
          v-if="playingEpisode && !isSpotify"
          :key="playingEpisode.url"
          :src="playingSrc"
          :title="playingEpisode.title"
          class="absolute inset-0 size-full border-0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          allowfullscreen
          loading="lazy"
          @load="coverFaded = true"
        />

        <!-- Spotify 用官方 Embed IFrame API 掛載（見 script 的 mountSpotify），才能點擊後直接幫使用者按播放 -->
        <div
          v-show="playingEpisode && isSpotify"
          ref="spotifyContainer"
          class="relative h-[352px] w-full"
        />

        <!-- 手機點封面也能播放；鍵盤與螢幕閱讀器用上方的集數按鈕 -->
        <div
          class="absolute inset-0 z-10 overflow-hidden transition-opacity duration-500"
          :class="showCovers ? 'opacity-100' : 'pointer-events-none opacity-0'"
          aria-hidden="true"
          @click="mobileSlot && mobileEpisode && onEpisodeClick(mobileEpisode)"
        >
          <img
            v-if="baseSrc"
            :src="baseSrc"
            alt=""
            class="absolute inset-0 size-full object-cover"
          >
          <div
            ref="previewClip"
            class="absolute inset-0 size-full overflow-hidden [clip-path:inset(0%_0%_100%_0%)]"
          >
            <img
              v-if="nextSrc"
              :src="nextSrc"
              alt=""
              class="absolute inset-0 size-full object-cover"
            >
          </div>
        </div>
      </div>
      </Teleport>
    </div>
  </section>
</template>
