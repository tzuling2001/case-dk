<script setup>
/**
 * Hero 最後畫面的退伍倒數
 * 自己用 useCountdown 每秒重算，避免父層 Hero 跟著每秒重繪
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
  /** 倒數已經淡入時為 true；第一次會從 0 滾到目前數字 */
  active: {
    type: Boolean,
    default: true,
  },
})

const rootRef = ref(null)
const inView = useInView(rootRef)
const { parts, phase } = useCountdown(() => props.target, () => props.active && inView.value)
const lengthOf = (value) => String(value).length
</script>

<template>
  <div ref="rootRef" class="w-full text-white">
    <p class="sr-only">
      {{ label }}：{{ parts.months }} 個月，共 {{ parts.days }} 天 {{ parts.hours }} 小時 {{ parts.minutes }} 分鐘 {{ parts.seconds }} 秒
    </p>

    <div aria-hidden="true" class="tabular-nums w-fit mx-auto">
      <div class="flex items-baseline justify-between">
        <span class="text-[clamp(72px,11vw,128px)] font-normal leading-none"><AtomDecoRollingDigits :value="parts.months" :digits="lengthOf(parts.months)" :phase="phase" /></span>
        <span class="text-[clamp(32px,5.5vw,64px)] leading-none">{{ parts.months === 1 ? 'month' : 'months' }}</span>
      </div>

      <img :src="dividerSrc" alt="" width="618" height="1" class="mt-[clamp(12px,1.6vw,19px)] block h-px w-full" >

      <!-- 時分秒固定保留兩位數的寬度：整塊寬度由文字撐開並置中，剩個位數時才不會變窄而跳動 -->
      <p class="mt-5 whitespace-nowrap text-center leading-none">
        <span class="text-[clamp(26px,5.5vw,64px)]"><AtomDecoRollingDigits :value="parts.days" :digits="lengthOf(parts.days)" :phase="phase" /></span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> Days </span>
        <span class="text-[clamp(26px,5.5vw,64px)]"><AtomDecoRollingDigits :value="parts.hours" :digits="2" :phase="phase" /></span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> hrs. </span>
        <span class="text-[clamp(26px,5.5vw,64px)]"><AtomDecoRollingDigits :value="parts.minutes" :digits="2" :phase="phase" /></span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> min. </span>
        <span class="text-[clamp(26px,5.5vw,64px)]"><AtomDecoRollingDigits :value="parts.seconds" :digits="2" :phase="phase" /></span>
        <span class="text-[clamp(16px,3.44vw,40px)]"> sec.</span>
      </p>
    </div>
  </div>
</template>
