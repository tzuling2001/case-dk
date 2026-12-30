<script setup>
import SerenadeAccordion from './SerenadeAccordion.vue'
import homeData from '../../assets/data/home.json'
import chevronSrc from '../../assets/image/memories/scroll-chevron.svg'


const { hero } = homeData
</script>

<template>
  <div class="relative flex flex-col z-10 w-full px-8 md:px-16 font-helvetica font-light text-white min-h-screen pb-10 pt-4 md:pt-[73px]">
    <!-- 撐出固定 Header 的高度；padding-top 只對應設計稿間距（桌面標題 top 145 − 72＝73，手機 16） -->
    <div class="h-header shrink-0" aria-hidden="true" />
    <h2
      id="serenade-title"
      class="z-20 mb-10 break-keep text-[24px] leading-[1.2] md:mb-0 md:text-[48px] lg:text-[72px]"
    >
      도겸X승관 <br class="md:hidden">1st Mini Album <br class="md:hidden">'소야곡'
    </h2>
    <div class="flex-1 min-h-0">
      <SerenadeAccordion />
    </div>
    <!-- 手機改由下方的 CommonSiteCredits 顯示 -->
    <div class="hidden w-full items-center justify-between pt-10 text-sm md:flex">
      <p>{{ hero.archive }}</p>
      <NuxtLink
        to="/live-recap"
        class="pointer-events-auto relative flex h-8 w-[104px] items-center justify-center rounded-full border border-white text-xl leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-[37px] md:w-[123px] md:text-2xl touch:opacity-60"
      >
        Live Recap
      </NuxtLink>
      <p>{{ hero.birthday }}</p>
    </div>
  </div>
</template>
