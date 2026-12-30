<script setup>
/**
 * Photos 入口：Return of Happiness
 * 設計稿：Figma「給TZ」25:639（1163×756）；手機版無設計稿，連結樣式沿用手機選單
 * 進場文字由遮罩往上浮現；電腦版移動滑鼠時堆疊出現後台上傳的照片
 */
import homeData from '../../assets/data/home.json'

usePageSeo({ title: 'Photos' })

const { archive, birthday } = homeData.hero
const { settings } = useSiteSettings()
const stackImages = computed(() => photoStackImages(settings.value[PHOTO_STACK_KEY]))
const LINKS = [
  { to: '/photos/archive', label: 'Photo Archive', position: 'md:left-[20.9%]' },
  { to: '/photos/slogan', label: 'Slogan Project', position: 'md:left-[65.2%]' },
]
</script>

<template>
  <section class="relative isolate flex h-svh min-h-[520px] flex-col bg-bgc-mist px-8 font-helvetica text-black md:block md:bg-white md:px-0">
    <CommonPhotoStack v-if="stackImages.length" :images="stackImages" />
    <div class="h-header shrink-0 md:hidden" aria-hidden="true" />

    <!-- 大字分散在畫面上下，連結夾在中間；手機字級讓最寬的 Happiness 剛好填滿左右 32px 之間 -->
    <h1
      aria-label="Return of Happiness"
      class="contents text-[calc((100vw-4rem)/4.9)] leading-none md:text-[clamp(64px,8.25vw,132px)]"
    >
      <span aria-hidden="true" class="order-1 pt-6 md:absolute md:left-[4.9vw] md:top-[17%] md:pt-0">
        <AtomRevealText>Return</AtomRevealText>
      </span>
      <span
        aria-hidden="true"
        class="order-3 flex flex-col items-end pb-8 md:absolute md:bottom-[11.5%] md:right-[4.9vw] md:flex-row md:gap-[8vw] md:pb-0"
      >
        <AtomRevealText :delay="0.1">of</AtomRevealText>
        <AtomRevealText :delay="0.2">Happiness</AtomRevealText>
      </span>
    </h1>

    <nav aria-label="Photos" class="order-2 my-auto font-light md:my-0">
      <ul>
        <li
          v-for="(link, index) in LINKS"
          :key="link.to"
          class="border-b border-black/70 md:absolute md:top-[53.8%] md:border-0"
          :class="link.position"
        >
          <NuxtLink
            :to="link.to"
            class="flex h-12 items-center gap-4 text-[19px] leading-none transition-opacity hover:opacity-60 touch:opacity-60 md:-my-3 md:h-auto md:py-3 md:text-sm"
          >
            <AtomRevealText class="flex items-center gap-4" :delay="0.35 + index * 0.1">
              <span class="hidden size-1 shrink-0 bg-current md:block" aria-hidden="true" />
              {{ link.label }}
            </AtomRevealText>
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <div class="order-4 flex justify-between pb-10 text-xs font-light md:absolute md:inset-x-[4.9vw] md:bottom-[7%] md:pb-0 md:text-sm">
      <AtomRevealText :delay="0.55">{{ archive }}</AtomRevealText>
      <AtomRevealText :delay="0.55">{{ birthday }}</AtomRevealText>
    </div>
  </section>
</template>
