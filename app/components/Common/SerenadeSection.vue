<script setup>
import SerenadeAccordion from './SerenadeAccordion.vue'
import homeData from '../../assets/data/home.json'

const { hero } = homeData
</script>

<template>
  <div class="relative flex flex-col z-10 w-full px-10 md:px-16 font-helvetica font-light text-white min-h-screen pb-10 pt-[120px]">
    <h2
      class="z-20 flex items-center text-[72px]"
    >
      도겸X승관 1st Mini Album '소야곡'
    </h2>
    <div class="flex-1 min-h-0">
      <SerenadeAccordion />
    </div>
    <div class="w-full flex items-center justify-between text-xs md:text-sm">
      <p>{{ hero.archive }}</p>
      <p>{{ hero.birthday }}</p>
    </div>
  </div>
</template>
