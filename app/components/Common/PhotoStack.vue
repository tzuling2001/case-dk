<script setup>
/**
 * 游標堆疊照片：滑鼠每移動一段距離，就在游標處疊上下一張，停下後依序淡出
 * 純裝飾：觸控裝置、減少動態效果、沒有照片時都不啟用
 * 監聽的是父層元素，所以文字與連結可以蓋在上面，不影響點擊
 */
const props = defineProps({
  /** 圖片網址，依序循環使用 */
  images: { type: Array, default: () => [] },
})

/** 滑鼠移動多少 px 出現下一張；越小疊得越密 */
const STEP = 60
const HOLD_SECONDS = 0.7

const { $gsap: gsap } = useNuxtApp()

const root = ref(null)
// 第一次移入才載入圖片，不佔首屏流量
const loaded = ref(false)

let host = null
let canHover = null
let reducedMotion = null
let last = null
let next = 0
let layer = 0

const isReady = (img) => img.complete && img.naturalWidth > 0

function show(img, { x, y }) {
  layer += 1
  gsap.killTweensOf(img)
  gsap.set(img, { x, y, xPercent: -50, yPercent: -50, zIndex: layer })
  gsap.timeline()
    .fromTo(img, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out' })
    .to(img, { autoAlpha: 0, scale: 0.94, duration: 0.45, ease: 'power2.in' }, `+=${HOLD_SECONDS}`)
}

function onMove(event) {
  if (event.pointerType !== 'mouse' || !canHover.matches || reducedMotion.matches) return
  loaded.value = true

  const rect = root.value.getBoundingClientRect()
  const point = { x: event.clientX - rect.left, y: event.clientY - rect.top }
  if (last && Math.hypot(point.x - last.x, point.y - last.y) < STEP) return

  const imgs = [...root.value.querySelectorAll('img')]
  const index = next % props.images.length
  // 還沒載入完就先等，下次移動再試
  if (!imgs[index] || !isReady(imgs[index])) return

  last = point
  next = index + 1
  show(imgs[index], point)
}

const onLeave = () => {
  last = null
}

onMounted(() => {
  if (!props.images.length) return
  canHover = window.matchMedia('(hover: hover) and (pointer: fine)')
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  host = root.value.parentElement
  host.addEventListener('pointermove', onMove)
  host.addEventListener('pointerleave', onLeave)
})

onBeforeUnmount(() => {
  host?.removeEventListener('pointermove', onMove)
  host?.removeEventListener('pointerleave', onLeave)
  if (root.value) gsap.killTweensOf(root.value.querySelectorAll('img'))
})
</script>

<template>
  <div ref="root" class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    <template v-if="loaded">
      <img
        v-for="image in images"
        :key="image"
        :src="image"
        alt=""
        class="invisible absolute left-0 top-0 max-h-[46vh] w-[clamp(140px,15vw,240px)] max-w-none object-cover"
      >
    </template>
  </div>
</template>
