<script setup>
/**
 * 倒數用的滾動數字，一律往上滾；位數固定、靠右對齊，數字變少時寬度不變；字級與字重沿用外層
 * - idle／rolling：每一位是一條直欄，從 0 滾到目標數字（右邊的位數多滾幾圈）
 * - live：只有變動的那一位往上換，舊數字滑出、新數字從下方滑入
 * 階段由 useCountdown 控制；里程碑日期用的是 RollingCount
 */
const props = defineProps({
  value: { type: Number, required: true },
  /** 至少保留幾位數的寬度 */
  digits: { type: Number, default: 1 },
  phase: { type: String, default: 'live' },
})

const chars = computed(() => String(props.value).padStart(props.digits, ' ').split(''))

/** 直欄內容：從 0 依序數到目標數字，turns 是中途多滾的圈數 */
const stripOf = (char, turns) =>
  char === ' ' ? [' '] : Array.from({ length: turns * 10 + Number(char) + 1 }, (_, n) => n % 10)

const strips = computed(() => chars.value.map(stripOf))

const stripStyle = (strip) => ({
  transform: `translateY(-${props.phase === 'rolling' ? strip.length - 1 : 0}em)`,
  transitionDuration: props.phase === 'rolling' ? `${COUNTDOWN_ROLL_MS}ms` : '0ms',
})
</script>

<template>
  <span class="inline-flex whitespace-pre leading-none">
    <span v-for="(char, index) in chars" :key="chars.length - index" class="digit">
      <!-- 撐出一位數的寬度，空位也不會塌掉 -->
      <span class="invisible">0</span>
      <Transition v-if="phase === 'live'" name="roll">
        <span :key="char">{{ char }}</span>
      </Transition>
      <span v-else class="strip" :style="stripStyle(strips[index])">
        <span v-for="(number, step) in strips[index]" :key="step" class="block h-[1em]">{{ number }}</span>
      </span>
    </span>
  </span>
</template>

<style scoped>
/* 用 clip-path 而不是 overflow 裁切，才不會影響與單位文字的基線對齊 */
.digit {
  position: relative;
  display: inline-grid;
  justify-items: center;
  clip-path: inset(0);
}

.digit > * {
  grid-area: 1 / 1;
}

.strip {
  position: absolute;
  inset: 0 0 auto;
  text-align: center;
  transition: transform cubic-bezier(0.3, 0.2, 0.2, 1);
}

.roll-enter-active,
.roll-leave-active {
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.roll-enter-from {
  transform: translateY(100%);
}

.roll-leave-to {
  transform: translateY(-100%);
}

@media (prefers-reduced-motion: reduce) {
  .roll-enter-active,
  .roll-leave-active {
    transition: none;
  }
}
</style>
