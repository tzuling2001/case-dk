<script setup>
/**
 * Hero 最後畫面的退伍倒數
 * 自己用 useNow 每秒重算，避免父層 Hero 跟著每秒重繪
 */
const props = defineProps({
  /** 目標時間（ISO 字串，例如 home.json 的 countdown.target） */
  target: {
    type: String,
    required: true,
  },
  /** 給螢幕閱讀器的說明 */
  label: {
    type: String,
    required: true,
  },
  dividerSrc: {
    type: String,
    required: true,
  },
})

const now = useNow()
const parts = computed(() => diffParts(now.value, Date.parse(props.target)))
</script>

<template>
  <div class="w-full text-white">
    <p class="sr-only">
      {{ label }}：{{ parts.months }} 個月，共 {{ parts.days }} 天 {{ parts.hours }} 小時 {{ parts.minutes }} 分鐘 {{ parts.seconds }} 秒
    </p>

    <div aria-hidden="true" class="tabular-nums w-fit mx-auto">
      <div class="flex items-baseline justify-between">
        <span class="text-[clamp(72px,11vw,128px)] font-normal leading-none">{{ parts.months }}</span>
        <span class="text-[clamp(32px,5.5vw,64px)] leading-none">mon.</span>
      </div>

      <img :src="dividerSrc" alt="" width="618" height="1" class="mt-[clamp(12px,1.6vw,19px)] block h-px w-full" >

      <p class="mt-5 whitespace-nowrap text-center leading-none">
        <span class="text-[clamp(26px,5.5vw,64px)]">{{ parts.days }}</span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> Days </span>
        <span class="text-[clamp(26px,5.5vw,64px)]">{{ parts.hours }}</span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> hrs. </span>
        <span class="text-[clamp(26px,5.5vw,64px)]">{{ parts.minutes }}</span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> min. </span>
        <span class="text-[clamp(26px,5.5vw,64px)]">{{ parts.seconds }}</span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> sec.</span>
      </p>
    </div>
  </div>
</template>
