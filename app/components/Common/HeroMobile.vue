<script setup>
/**
 * 首頁 Hero 手機版（768px 以下）：影片＋標題 → 鈴蘭影像 → 退伍倒數，一般捲動加淡入
 * 桌面與平板的捲動動畫見 HeroSection
 * 設計稿：Figma「給TZ」89:2467（寬 360）
 */
import homeData from '../../assets/data/home.json'

const { hero } = homeData
const { app } = useRuntimeConfig()
const videos = useHomeVideos()
const { settings } = useSiteSettings()
const asset = (path) => withBase(app.baseURL, path)

const titleWords = `${hero.title.start} ${hero.title.end}`.split(' ')
const social = computed(() => settings.value.header?.social || {})

const sectionRef = ref(null)
const videoRef = ref(null)
const cardRef = ref(null)
const countdownRef = ref(null)

const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const videoInView = useInView(videoRef)
const cardInView = useInView(cardRef)
const cardEntered = useInView(cardRef, { once: true, threshold: 0.2 })
const countdownEntered = useInView(countdownRef, { once: true, threshold: 0.2 })

const now = useNow()
const countdownTarget = Date.parse(hero.countdown.target)
const countdown = computed(() => diffParts(now.value, countdownTarget))

const enterClass = (entered) => [
  'transition duration-1000 ease-out motion-reduce:transition-none',
  entered ? 'opacity-100' : 'translate-y-4 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100',
]

const scrollPastHero = () => {
  window.scrollTo({
    top: window.scrollY + sectionRef.value.getBoundingClientRect().bottom,
    behavior: reducedMotion.value ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <section
    ref="sectionRef"
    aria-label="Until the Lilies Bloom"
    class="bg-bgc-mist font-roboto font-light text-black"
  >
    <div ref="videoRef" class="relative aspect-[360/359] max-h-svh w-full overflow-hidden text-white">
      <CommonBackgroundVideo
        v-bind="videos.hero"
        :playing="videoInView && !reducedMotion"
        preload="none"
      />
      <div class="absolute inset-0 bg-ink/[.34] mix-blend-darken" />

      <div class="absolute inset-x-4 bottom-[34px]">
        <h1
          class="flex justify-between text-base leading-[19px]"
          :aria-label="titleWords.join(' ')"
        >
          <span v-for="word in titleWords" :key="word">{{ word }}</span>
        </h1>

        <div class="mt-3.5 grid grid-cols-[1fr_auto_1fr] items-center">
          <a
            v-if="social.instagram"
            :href="social.instagram"
            target="_blank"
            rel="noopener noreferrer"
            class="justify-self-start py-1 text-xs touch:opacity-60"
          >
            {{ social.title }}
          </a>
          <button
            type="button"
            class="relative col-start-2 flex h-[25px] w-[84px] items-center justify-center rounded-full border border-white text-base leading-none after:absolute after:-inset-2.5 touch:opacity-60"
            @click="scrollPastHero"
          >
            {{ hero.scrollLabel }}
            <img
              :src="asset('/assets/hero/scroll-arrow-sm.svg')"
              alt=""
              width="12"
              height="4"
              class="absolute left-1/2 top-full mt-[11px] -translate-x-1/2 animate-scroll-hint motion-reduce:animate-none"
            >
          </button>
          <p class="justify-self-end text-[15px] leading-none">{{ hero.birthday }}</p>
        </div>
      </div>
    </div>

    <div class="mx-auto max-w-[480px] px-[33px] pb-[33px] pt-[35px]">
      <div ref="cardRef" class="aspect-[295/203] overflow-hidden" :class="enterClass(cardEntered)">
        <CommonBackgroundVideo
          v-bind="videos.heroCard"
          :playing="cardInView && !reducedMotion"
          preload="none"
        />
      </div>

      <div ref="countdownRef" class="mt-5 px-[11px]" :class="enterClass(countdownEntered)">
        <CommonHeroCountdownMobile :parts="countdown" :label="hero.countdown.label" />
      </div>
    </div>
  </section>
</template>
