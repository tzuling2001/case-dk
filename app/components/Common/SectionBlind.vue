<script setup>
const { $gsap: gsap, $ScrollTrigger: ScrollTrigger } = useNuxtApp()

// ===============================
// Props
// ===============================
const props = defineProps({
  color: { type: String, default: '#111111' },
  image: { type: String, default: '' },
  stripes: { type: Number, default: 10 },
  startTrigger: { type: String, default: '' },
  startPosition: { type: String, default: 'top top' },
  endTrigger: { type: String, default: '' },
  endPosition: { type: String, default: 'bottom bottom' },
})

// ===============================
// Refs
// ===============================
const zone = ref(null)
const stripeRefs = ref([])

let scrollTrigger = null

// ===============================
// fn
// ===============================
function setStripe(el, i) {
  if (el) stripeRefs.value[i] = el
}

function applyProgress(value) {
  const n = props.stripes
  // 愈大愈不會一次開很多條（0.35 ≈ 整片同時；0.7 ≈ 同時約 3 條）
  const overlap = 0.6
  const stagger = n > 1 ? overlap / (n - 1) : 0
  const duration = 1 - overlap
  const bandH = 100 / n
  const seamPx = 1

  stripeRefs.value.forEach((el, i) => {
    if (!el) return
    const order = n - 1 - i
    const start = order * stagger
    const local = Math.max(0, Math.min(1, (value - start) / duration))
    const bandTop = i * bandH
    const bandBottom = (n - 1 - i) * bandH
    const topExtra = i > 0 ? seamPx * local : 0
    const botExtra = i < n - 1 ? seamPx * local : 0
    const topInset = `calc(${bandTop + bandH * (1 - local)}% - ${topExtra}px)`
    const bottomInset = `calc(${bandBottom}% - ${botExtra}px)`
    gsap.set(el, { clipPath: `inset(${topInset} 0 ${bottomInset} 0)` })
  })
}

function killScrollTrigger() {
  scrollTrigger?.kill()
  scrollTrigger = null
}

function setupBlindScroll() {
  killScrollTrigger()

  applyProgress(0)

  scrollTrigger = ScrollTrigger.create({
    trigger: props.startTrigger || zone.value,
    start: props.startPosition,
    endTrigger: props.endTrigger || undefined,
    end: props.endPosition,
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: self => applyProgress(self.progress),
    onRefresh: self => applyProgress(self.progress),
  })

  ScrollTrigger.refresh()
}

// ===============================
// Lifecycle
// ===============================
function refreshBlind() {
  ScrollTrigger.refresh()
}

onMounted(() => {
  nextTick(() => {
    setupBlindScroll()
    document.fonts?.ready.then(refreshBlind)
  })
  window.addEventListener('load', refreshBlind)
  window.addEventListener('resize', refreshBlind)
})

onBeforeUnmount(() => {
  window.removeEventListener('load', refreshBlind)
  window.removeEventListener('resize', refreshBlind)
  killScrollTrigger()
})
</script>

<template>
  <!-- 佔一屏：關滿後就是下一區底色，不是蓋在內容上的 fixed 遮罩 -->
  <div
    ref="zone"
    class="pointer-events-none relative h-screen w-full overflow-hidden"
    aria-hidden="true"
  >
    <div
      v-for="n in stripes"
      :key="n"
      :ref="(el) => setStripe(el, n - 1)"
      class="absolute inset-0 bg-cover bg-center"
      :style="{
        zIndex: n,
        backgroundColor: color,
        backgroundImage: image ? `url(${image})` : undefined,
      }"
    />
  </div>
</template>
