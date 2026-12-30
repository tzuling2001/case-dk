<script setup>
/**
 * Scroll 按鈕下方往下循環的箭頭；放在按鈕（relative）裡面，src、width、height 與間距直接寫在元件上
 * 按鈕離開畫面時暫停
 */
const arrow = ref(null)
// 觀察按鈕而不是箭頭：箭頭會移動，移到被裁切的位置時會誤判成離開畫面而停住
const button = ref(null)
onMounted(() => { button.value = arrow.value?.parentElement })
const inView = useInView(button)
</script>

<template>
  <img
    ref="arrow"
    alt=""
    class="absolute left-1/2 top-full -translate-x-1/2 animate-scroll-hint motion-reduce:animate-none"
    :style="{ animationPlayState: inView ? 'running' : 'paused' }"
  >
</template>
