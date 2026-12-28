<script setup>
import SerenadeAccordion from './SerenadeAccordion.vue'
import homeData from '../../assets/data/home.json'
import chevronSrc from '../../assets/image/memories/scroll-chevron.svg'


const { hero } = homeData
</script>

<template>
  <div class="relative flex flex-col z-10 w-full px-10 md:px-16 text-white min-h-screen pb-10 pt-[120px]">
    <h2
      class="z-20 flex items-center text-[72px]"
    >
      도겸X승관 1st Mini Album '소야곡'
    </h2>
    <div class="flex-1 min-h-0">
      <SerenadeAccordion />
    </div>
    <div class="w-full flex items-center justify-between text-xs md:text-sm pt-10">
      <p>{{ hero.archive }}</p>
      <NuxtLink
        to="/live-recap"
        class="pointer-events-auto relative flex h-8 w-[104px] items-center justify-center rounded-full border border-white text-xl leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-[37px] md:w-[123px] md:text-2xl"
      >
        Live Recap
      </NuxtLink>
      <p>{{ hero.birthday }}</p>
    </div>
  </div>
</template>
