<script setup>
const { $gsap: gsap, $ScrollTrigger: ScrollTrigger } = useNuxtApp()

// ===============================
// Props
// ===============================
const props = defineProps({
  color: { type: String, default: '#111111' },
  /** 有圖時只用圖，color 不生效 */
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

// 有圖時不墊底色：葉片邊緣落在半個像素上時，底色會從接縫透出一條細線
const stripeBackground = computed(() =>
  props.image ? { backgroundImage: `url(${props.image})` } : { backgroundColor: props.color },
)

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
    // 還沒開始關的葉片要真正隱藏：只裁到高度 0 時，邊界若落在半個像素上仍會畫出一條細線
    gsap.set(el, {
      clipPath: `inset(${topInset} 0 ${bottomInset} 0)`,
      visibility: local > 0 ? 'visible' : 'hidden',
    })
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
    <!-- 預設 invisible，由 applyProgress 的 inline style 打開；不寫進 :style，重新渲染時才不會被蓋回隱藏 -->
    <div
      v-for="n in stripes"
      :key="n"
      :ref="(el) => setStripe(el, n - 1)"
      class="invisible absolute inset-0 bg-cover bg-center"
      :style="{
        zIndex: n,
        ...stripeBackground,
      }"
    />
  </div>
</template>
