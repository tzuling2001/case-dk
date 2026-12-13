<script setup>
const props = defineProps({
  color: { 
    type: String, 
    default: '#111111' 
  },
  image: { type: String, default: null },
  stripes: { type: Number, default: 10 },
  overlay: { type: Boolean, default: true },
  overlayOpacity: { type: Number, default: 0.6 },
})

const root = ref(null)
const stripeRefs = ref([])

const containerSize = ref({ width: 0, height: 0 })
const naturalSize = ref({ width: 0, height: 0 })

let resizeObserver = null

function setStripe(el, i) {
  if (el) stripeRefs.value[i] = el
}

function loadNaturalSize(src) {
  if (!src || !import.meta.client) return
  const img = new Image()
  img.onload = () => {
    naturalSize.value = { width: img.naturalWidth, height: img.naturalHeight }
  }
  img.src = src
}

function measureContainer() {
  if (!root.value) return
  const rect = root.value.getBoundingClientRect()
  containerSize.value = { width: rect.width, height: rect.height }
}

function stripeStyle(index) {
  if (!props.image) return { background: props.color }

  const { width: cw, height: ch } = containerSize.value
  const { width: iw, height: ih } = naturalSize.value
  if (!cw || !ch || !iw || !ih) {
    return { background: props.color }
  }

  const n = props.stripes
  const rowHeight = ch / n
  const scale = Math.max(cw / iw, ch / ih)
  const coverW = iw * scale
  const coverH = ih * scale
  const offsetX = (cw - coverW) / 2
  const offsetY = (ch - coverH) / 2 - index * rowHeight

  return {
    backgroundImage: `url(${props.image})`,
    backgroundSize: `${coverW}px ${coverH}px`,
    backgroundPosition: `${offsetX}px ${offsetY}px`,
    backgroundRepeat: 'no-repeat',
  }
}

function applyProgress(value) {
  const { $gsap } = useNuxtApp()
  const n = props.stripes
  const span = 1 / n
  stripeRefs.value.forEach((el, i) => {
    // 由下往上依序關閉：最底下那條最早開始、最上面那條最晚關滿
    const order = n - 1 - i
    const start = order * span * 0.6
    const local = Math.max(0, Math.min(1, (value - start) / (span * 0.4 + span)))
    $gsap.set(el, { scaleY: local })
  })
}

onMounted(() => {
  const { $gsap } = useNuxtApp()
  $gsap.set(stripeRefs.value, { scaleY: 0, transformOrigin: 'bottom' })

  measureContainer()
  loadNaturalSize(props.image)
  resizeObserver = new ResizeObserver(measureContainer)
  resizeObserver.observe(root.value)
})

watch(() => props.image, (src) => loadNaturalSize(src))

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

defineExpose({ applyProgress })
</script>

<template>
  <!-- 對齊 pxpush .overlay：absolute 蓋滿 hero、grid 橫條、不擋操作 -->
  <div
    ref="root"
    class="pointer-events-none absolute inset-0 z-40 grid h-full w-full overflow-hidden"
    :style="{ gridTemplateRows: `repeat(${stripes}, 1fr)` }"
    aria-hidden="true"
  >
    <div v-for="n in stripes" :key="n" class="relative w-full min-h-0">
      <div
        :ref="(el) => setStripe(el, n - 1)"
        class="absolute -inset-px origin-bottom will-change-transform"
        :style="stripeStyle(n - 1)"
      >
        <div
          v-if="overlay"
          class="absolute inset-0 bg-black"
          :style="{ opacity: overlayOpacity }"
        />
      </div>
    </div>
  </div>
</template>
