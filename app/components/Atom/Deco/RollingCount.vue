<script setup>
/**
 * 滾動數字（同南山 WebLoadingRollingCount 的直欄堆疊思路）
 * 視窗高 1em；每位 0–9 以 1em 堆疊，用 em 位移（勿用 %，% 會相對整條欄高）。
 */
const props = defineProps({
  value: {
    type: [String, Number],
    default: '',
  },
  /** 秒 */
  duration: {
    type: Number,
    default: 0.55,
  },
})

const text = computed(() => String(props.value ?? ''))
const chars = computed(() => text.value.split(''))

function isDigit(ch) {
  return ch >= '0' && ch <= '9'
}
</script>

<template>
  <span
    class="inline-flex h-[1em] items-center justify-center leading-none"
    :aria-label="text || undefined"
  >
    <template v-for="(ch, i) in chars" :key="i">
      <span
        v-if="isDigit(ch)"
        class="relative inline-block h-full w-[0.62em] overflow-hidden text-center leading-none"
        aria-hidden="true"
      >
        <span
          class="absolute inset-x-0 top-0 will-change-transform"
          :style="{
            transform: `translate3d(0, -${Number(ch)}em, 0)`,
            transition: `transform ${duration}s cubic-bezier(0.22, 1, 0.36, 1)`,
          }"
        >
          <span
            v-for="n in 10"
            :key="n"
            class="block h-[1em] w-full leading-none"
          >{{ n - 1 }}</span>
        </span>
      </span>
      <span
        v-else
        class="inline-block leading-none"
        aria-hidden="true"
      >{{ ch }}</span>
    </template>
  </span>
</template>
