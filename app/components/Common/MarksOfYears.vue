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
  <div class="flex items-baseline gap-6 text-4xl font-normal leading-none md:text-5xl">
    <span>{{ prefix }}</span>
    <span>{{ years }}</span>
    <span>{{ suffix }}</span>
  </div>
</template>
