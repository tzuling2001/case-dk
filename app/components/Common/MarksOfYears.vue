<script setup>
// 文字由後台 timeline.marks 提供，元件本身不帶預設內容
defineProps({
  prefix: {
    type: String,
    default: '',
  },
  years: {
    type: [Number, String],
    default: '',
  },
  suffix: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <div class="flex items-baseline gap-3 whitespace-nowrap md:gap-6 text-[clamp(30px,9.6vw,36px)] font-normal leading-none lg:text-5xl">
    <span>{{ prefix }}</span>
    <span>{{ years }}</span>
    <span>{{ suffix }}</span>
  </div>
</template>
