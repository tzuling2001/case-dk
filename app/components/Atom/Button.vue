<script setup>
/**
 * 膠囊外框按鈕：給 to 就輸出連結，沒給就是一般按鈕
 * 尺寸由內距與最小寬度決定，文字較長時會自動變寬；class、style、@click 直接寫在元件上即可
 */
import { cva } from 'class-variance-authority'
// :is 不能用字串 'NuxtLink'，自動匯入的元件要明確 import 才找得到
import { NuxtLink } from '#components'

const props = defineProps({
  /** 連結路徑；留空則為 <button> */
  to: { type: String, default: '' },
  tone: { type: String, default: 'white' },
  /** md 24px；sm 18px，給較長的文字 */
  size: { type: String, default: 'md' },
})

// 行高固定，字級不同時按鈕高度仍一致
// touch 要加 !：外層可能用 inline style 控制淡入淡出的 opacity
const button = cva(
  'relative inline-flex min-w-[123px] items-center justify-center whitespace-nowrap rounded-full border px-4 py-[5.5px] leading-6 touch:!opacity-60',
  {
    variants: {
      tone: {
        white: 'border-white text-white focus-visible:outline-white',
      },
      size: {
        md: 'text-2xl',
        sm: 'text-lg',
      },
    },
  },
)

// 連結與按鈕各自需要的標籤和屬性
const root = computed(() =>
  props.to
    ? { is: NuxtLink, attrs: { to: props.to } }
    : { is: 'button', attrs: { type: 'button' } },
)
</script>

<template>
  <component :is="root.is" v-bind="root.attrs" :class="button({ tone, size })">
    <slot />
  </component>
</template>
