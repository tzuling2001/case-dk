<script setup>
/**
 * 背景影片：靜音、循環、不進入無障礙樹
 * 先給 WebM（較小），瀏覽器不支援時改用 MP4；播放與否由父元件的 playing 決定
 * 沒有 MP4（後台還沒上傳影片）時只顯示封面圖
 */
const props = defineProps({
  webm: { type: String, default: '' },
  mp4: { type: String, default: '' },
  poster: { type: String, default: '' },
  playing: { type: Boolean, default: false },
  // 暫停時回到第一格：讓畫面跟封面一致，下次進場從頭播
  resetOnPause: { type: Boolean, default: false },
  preload: { type: String, default: 'metadata' },
})

const { app } = useRuntimeConfig()
const asset = (path) => (path ? withBase(app.baseURL, path) : undefined)

const videoRef = ref(null)

const sync = (play) => {
  const video = videoRef.value
  if (!video) return
  if (play) {
    video.play().catch(() => {})
    return
  }
  video.pause()
  // 只在播過之後才倒回；設定 currentTime 會觸發下載，未播放時改了會讓 preload="none" 失效
  if (props.resetOnPause && video.currentTime > 0) video.currentTime = 0
}

watch(() => props.playing, sync)
// 等下一個畫面再決定：父元件在自己的 onMounted 才量得到是否在畫面內，太早呼叫 play() 會讓 preload="none" 失效
onMounted(() => requestAnimationFrame(() => sync(props.playing)))
</script>

<template>
  <img
    v-if="!mp4"
    :src="asset(poster)"
    alt=""
    class="size-full object-cover"
    decoding="async"
    aria-hidden="true"
  >
  <video
    v-else
    ref="videoRef"
    class="size-full object-cover"
    :poster="asset(poster)"
    :muted="true"
    loop
    playsinline
    :preload="preload"
    tabindex="-1"
    aria-hidden="true"
  >
    <source v-if="webm" :src="asset(webm)" type="video/webm">
    <source :src="asset(mp4)" type="video/mp4">
  </video>
</template>
