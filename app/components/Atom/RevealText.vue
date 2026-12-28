<script setup>
/**
 * 遮罩文字：進入頁面時，文字從遮罩下緣往上浮現
 * 純 CSS 動畫，靜態 HTML 一顯示就會播放，不用等 JS 載入
 */
defineProps({
  /** 延遲秒數，用來安排多段文字的先後 */
  delay: { type: Number, default: 0 },
})

defineOptions({ inheritAttrs: false })
</script>

<template>
  <span class="mask">
    <span class="text block" :style="{ animationDelay: `${delay}s` }" v-bind="$attrs"><slot /></span>
  </span>
</template>

<style scoped>
/* 四周多留空間，g、p 的下緣與 f 的右端才不會被裁掉；用負 margin 抵消，不影響排版 */
.mask {
  display: block;
  overflow: hidden;
  margin: -0.2em -0.1em;
  padding: 0.2em 0.1em;
}

.text {
  animation: reveal-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

/* 位移要超過文字高度加上遮罩的留白，起點才會完全看不到 */
@keyframes reveal-up {
  from {
    transform: translateY(calc(100% + 0.4em));
  }
}

@media (prefers-reduced-motion: reduce) {
  .text {
    animation: none;
  }
}
</style>
