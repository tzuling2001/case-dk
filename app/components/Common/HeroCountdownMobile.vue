<script setup>
/**
 * 手機版退伍倒數：含秒數；只負責顯示，時間由父層傳入
 */
const props = defineProps({
  /** useCountdown() 的剩餘時間 */
  parts: {
    type: Object,
    required: true,
  },
  /** 給螢幕閱讀器的說明 */
  label: {
    type: String,
    required: true,
  },
  /** useCountdown() 的滾動階段 */
  phase: {
    type: String,
    default: 'live',
  },
})

const lengthOf = (value) => String(value).length

const details = computed(() => [
  { value: props.parts.days, digits: lengthOf(props.parts.days), unit: 'Days' },
  { value: props.parts.hours, digits: 2, unit: 'hrs.' },
  { value: props.parts.minutes, digits: 2, unit: 'mins.' },
  { value: props.parts.seconds, digits: 2, unit: 'secs.' },
])
</script>

<template>
  <div>
    <p class="sr-only">
      {{ label }}：{{ parts.months }} 個月，共 {{ parts.days }} 天 {{ parts.hours }} 小時 {{ parts.minutes }} 分鐘
    </p>

    <div aria-hidden="true" class="tabular-nums">
      <div class="flex items-baseline justify-between border-b border-black/60 pb-1.5">
        <span class="text-[56px] font-normal leading-none"><AtomDecoRollingDigits :value="parts.months" :digits="lengthOf(parts.months)" :phase="phase" /></span>
        <span class="text-[28px] leading-none">{{ parts.months === 1 ? 'month' : 'months' }}</span>
      </div>

      <p class="mt-3.5 flex justify-between whitespace-nowrap leading-none">
        <span v-for="{ value, digits, unit } in details" :key="unit">
          <span class="text-xl leading-none"><AtomDecoRollingDigits :value="value" :digits="digits" :phase="phase" /></span>
          <span class="ml-[3px] text-[13px]">{{ unit }}</span>
        </span>
      </p>
    </div>
  </div>
</template>
