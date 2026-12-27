<script setup>
/**
 * 首頁 DxS《소야곡》：左側分類手風琴，桌面 hover 集數切換封面、點擊播放影片
 * 目前首頁改用 tz 版的 <CommonSerenadeSection>，本元件保留未引用；要換回時注意 id="serenade" 與 index.vue 的 section 重複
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
}

async function mountSpotify(uri) {
  if (!uri) return
  const IFrameAPI = await loadSpotifyIframeApi()
  if (spotifyController) {
    spotifyController.loadUri(uri)
    spotifyController.play()
    return
  }
  await nextTick()
  if (!spotifyContainer.value) return
  IFrameAPI.createController(spotifyContainer.value, { uri, width: '100%', height: '352' }, (controller) => {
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
  playingEpisodeUrl.value = ''
  coverFaded.value = false
  nextSrc.value = ''
  baseSrc.value = openCategory.value?.episodes[0]?.thumb ?? ''
}

function onEpisodeHover(episode) {
  hoveredEpisodeUrl.value = episode.url
  revealIncoming(episode.thumb)
}

function onListLeave() {
  hoveredEpisodeUrl.value = ''
}

function onEpisodeClick(episode) {
  coverFaded.value = false
  playingEpisodeUrl.value = episode.url
}

const panelId = (index) => `serenade-panel-${index}`

function stopPlayback() {
  if (!playingEpisodeUrl.value) return
  playingEpisodeUrl.value = ''
  coverFaded.value = false
}

onMounted(() => {
  // 預設展開第一個分類，初始就聚焦在第一集，右側圖片才不會空白
  const firstEpisode = openCategory.value?.episodes[0]
  if (firstEpisode) {
    hoveredEpisodeUrl.value = firstEpisode.url
    baseSrc.value = firstEpisode.thumb
  }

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
    id="serenade"
    ref="rootEl"
    aria-labelledby="serenade-title"
    class="relative w-full isolate flex flex-col font-helvetica font-light text-white"
  >
    <div class="grid w-full grid-cols-1 gap-10 md:grid-cols-12 md:gap-[clamp(24px,3.6vw,42px)]">
      <!-- 左欄：分類清單 -->
      <ul class="flex w-full min-w-0 flex-col gap-4 md:col-span-7">
        <li
          v-for="(category, index) in categories"
          :key="category.id"
          @pointerleave="onListLeave"
          @focusout="onListLeave"
        >
          <!-- 列高固定整數（設計稿 68），1px 底線才不會落在小數像素上而粗細不一 -->
          <div class="relative flex h-14 items-center pb-2 md:h-[68px] md:pb-[11px]">
            <h3 class="text-[clamp(24px,3.1vw,36px)] leading-[1.15]">
              <button
                type="button"
                class="text-left transition-opacity after:absolute after:inset-0 hover:opacity-70"
                :aria-expanded="openIndex === index"
                :aria-controls="panelId(index)"
                @click="toggle(index)"
              >
                {{ category.title }}
              </button>
            </h3>

            <img
              :src="asset('/assets/serenade/arrow.svg')"
              alt=""
              width="20"
              height="10"
              class="ml-auto shrink-0 translate-y-1.5 transition-transform duration-300 motion-reduce:transition-none"
              :class="openIndex === index ? 'rotate-180' : ''"
            >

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
            class="grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none"
            :class="openIndex === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
            :inert="openIndex !== index"
          >
            <div class="min-h-0 overflow-hidden">
              <ul class="flex flex-col gap-[22px] pb-8 pt-4">
                <li v-for="episode in category.episodes" :key="episode.url">
                  <button
                    type="button"
                    class="flex text-[clamp(16px,1.72vw,20px)] leading-[1.15] transition-opacity hover:opacity-70"
                    :class="playingEpisodeUrl === episode.url ? 'underline' : 'opacity-70'"
                    :aria-label="episode.title"
                    :aria-current="playingEpisodeUrl === episode.url ? 'true' : undefined"
                    @mouseenter="onEpisodeHover(episode)"
                    @focus="onEpisodeHover(episode)"
                    @click="onEpisodeClick(episode)"
                  >
                    <span class="min-w-[clamp(140px,14.96vw,174px)] shrink-0 pr-3 text-left">{{ category.title }}</span>
                    <span>#{{ episode.number }}</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </li>
      </ul>

      <!-- 右欄：目前展開分類的播放區，手機不顯示；hover 換封面、點擊播放影片比照 SerenadeEpisodeCard -->
      <div
        class="relative hidden w-full min-w-0 overflow-hidden rounded-xl bg-black/50 md:sticky md:top-0 md:mt-20 md:col-span-5 md:block"
        :class="isSpotify ? 'md:h-[352px]' : 'aspect-[15/8]'"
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

        <div
          class="absolute inset-0 z-10 overflow-hidden transition-opacity duration-500"
          :class="showCovers ? 'opacity-100' : 'pointer-events-none opacity-0'"
          aria-hidden="true"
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
    </div>
  </section>
</template>
