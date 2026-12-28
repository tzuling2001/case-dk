<script setup>
/**
 * Photo Archive／Slogan Project 共用外框：標題、右上淡鈴蘭圖、底部資訊列
 * 設計稿：Figma「給TZ」25:667、25:724（寬 1163）；手機版無設計稿，沿用首頁手機版的底色與 32px 內距
 */
import homeData from '../../assets/data/home.json'

defineProps({
  title: { type: String, required: true },
  /** 底部列中央的 Scroll 按鈕 */
  scrollButton: { type: Boolean, default: false },
})

const { archive, birthday, scrollLabel } = homeData.hero
const { app } = useRuntimeConfig()
const asset = (path) => withBase(app.baseURL, path)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const scrollDown = () => {
  window.scrollBy({ top: window.innerHeight * 0.7, behavior: reducedMotion.value ? 'auto' : 'smooth' })
}
</script>

<template>
  <section class="relative flex min-h-svh flex-col overflow-x-clip bg-bgc-mist font-helvetica font-light text-black md:bg-white">
    <!-- 設計稿 234×382，靠右上；圖檔本身已帶 43% 透明度，這裡只再乘 16% -->
    <img
      :src="asset('/assets/photos/lily-stem.webp')"
      alt=""
      width="234"
      height="382"
      class="pointer-events-none absolute right-0 top-0 aspect-[234/382] h-auto w-[34vw] max-w-none opacity-[.16] md:w-[20.1vw]"
    >

    <!-- 標題在 y 144；上方 72px 是固定的 Header -->
    <div class="h-header shrink-0" aria-hidden="true" />
    <h1 class="relative flex items-center gap-4 px-8 pt-6 text-[28px] leading-[1.2] md:px-[4.9vw] md:pt-[72px] md:text-[32px]">
      <span class="size-1 shrink-0 bg-black" aria-hidden="true" />
      {{ title }}
    </h1>

    <div class="relative flex-1 pb-32 pt-6 md:pt-[26px]">
      <slot />
    </div>

    <div class="pointer-events-none fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-bgc-mist from-45% to-transparent pb-10 pt-16 md:from-white md:pb-[5.2vh]">
      <div class="flex items-center justify-between px-8 text-xs md:px-[4.9vw] md:text-sm">
        <p>{{ archive }}</p>
        <button
          v-if="scrollButton"
          type="button"
          class="pointer-events-auto relative flex h-8 w-[107px] items-center justify-center rounded-full border border-black bg-bgc-mist text-xl leading-none transition-colors hover:bg-black hover:text-white md:bg-white"
          @click="scrollDown"
        >
          {{ scrollLabel }}
          <img
            :src="asset('/assets/hero/scroll-arrow.svg')"
            alt=""
            width="18"
            height="6"
            class="absolute left-1/2 top-full mt-[9px] -translate-x-1/2 brightness-0"
          >
        </button>
        <p>{{ birthday }}</p>
      </div>
    </div>
  </section>
</template>
