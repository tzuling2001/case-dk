<script setup>
/**
 * 手機版退伍倒數：含秒數，數字有呼吸動態；只負責顯示，時間由父層傳入
 */
const props = defineProps({
  /** diffParts() 的結果 */
  parts: {
    type: Object,
    required: true,
  },
  /** 給螢幕閱讀器的說明 */
  label: {
    type: String,
    required: true,
  },
})

const details = computed(() => [
  { value: props.parts.days, unit: 'Days' },
  { value: props.parts.hours, unit: 'hrs.' },
  { value: props.parts.minutes, unit: 'mins.' },
  { value: props.parts.seconds, unit: 'secs.' },
])
</script>

<template>
  <div>
    <p class="sr-only">
      {{ label }}：{{ parts.months }} 個月，共 {{ parts.days }} 天 {{ parts.hours }} 小時 {{ parts.minutes }} 分鐘
    </p>

    <div aria-hidden="true" class="tabular-nums">
      <div class="flex items-baseline justify-between border-b border-black/60 pb-1.5">
        <span class="breathe text-[56px] font-normal leading-none">{{ parts.months }}</span>
        <span class="text-[28px] leading-none">mon.</span>
      </div>

      <p class="mt-3.5 flex justify-between whitespace-nowrap leading-none">
        <span v-for="{ value, unit } in details" :key="unit">
          <span class="breathe text-xl leading-none">{{ value }}</span>
          <span class="ml-[3px] text-[13px]">{{ unit }}</span>
        </span>
      </p>
    </div>
  </div>
</template>

<style scoped>
/* 呼吸：4 秒一個循環（2 秒變淡、2 秒回復） */
.breathe {
  animation: breathe 4s ease-in-out infinite;
}

@keyframes breathe {
  50% {
    opacity: 0.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .breathe {
    animation: none;
  }
}
</style>
