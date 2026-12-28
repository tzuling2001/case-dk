<script setup>
const props = defineProps({
  /** 要顯示的文字 */
  text: {
    type: String,
    default: '',
  },
  /** 預設顯示行數 */
  lines: {
    type: Number,
    default: 2,
  },
  /** hover 跑馬燈滾動速度（px / 秒） */
  speed: {
    type: Number,
    default: 48,
  },
  /** 移開 hover 時歸位的動畫秒數 */
  returnDuration: {
    type: Number,
    default: 1.0,
  },
  /** 右下角省略號的背景底色（用於漸層遮罩） */
  fadeBg: {
    type: String,
    default: '#ffffff',
  },
})

const viewportRef = ref(null)
const contentRef = ref(null)

const isHovered = ref(false)
const maxHeight = ref(null)
const overflowY = ref(0)

function measure() {
  const content = contentRef.value
  if (!content) return

  const style = window.getComputedStyle(content)
  const fontSize = parseFloat(style.fontSize) || 16
  const parsedLineHeight = parseFloat(style.lineHeight)
  const lineHeight = Number.isFinite(parsedLineHeight) ? parsedLineHeight : fontSize * 1.2

  const visibleHeight = Math.ceil(lineHeight * props.lines)
  maxHeight.value = visibleHeight
  overflowY.value = Math.max(0, Math.ceil(content.scrollHeight - visibleHeight))
}

let resizeObserver = null

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => measure())
    if (viewportRef.value) resizeObserver.observe(viewportRef.value)
    if (contentRef.value) resizeObserver.observe(contentRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

watch(
  () => [props.text, props.lines],
  async () => {
    isHovered.value = false
    await nextTick()
    measure()
  },
)

const scrollDuration = computed(() => {
  if (overflowY.value <= 0) return 0
  return Math.max(0.6, overflowY.value / props.speed)
})

const contentStyle = computed(() => {
  if (isHovered.value && overflowY.value > 0) {
    return {
      transform: `translate3d(0, -${overflowY.value}px, 0)`,
      transition: `transform ${scrollDuration.value}s linear`,
    }
  }
  return {
    transform: 'translate3d(0, 0, 0)',
    transition: `transform ${props.returnDuration}s cubic-bezier(0.22, 1, 0.36, 1)`,
  }
})

const viewportStyle = computed(() => {
  if (maxHeight.value != null) {
    return { maxHeight: `${maxHeight.value}px` }
  }
  return { maxHeight: `calc(${props.lines} * 1.2em)` }
})

const ellipsisStyle = computed(() => ({
  background: `linear-gradient(to right, transparent, ${props.fadeBg} 35%, ${props.fadeBg})`,
}))
</script>

<template>
  <div
    ref="viewportRef"
    class="pointer-events-auto relative overflow-hidden"
    :class="overflowY > 0 ? 'cursor-default' : ''"
    :style="viewportStyle"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <p
      ref="contentRef"
      class="whitespace-pre-line text-right text-balance"
      :style="contentStyle"
    >
      {{ text }}
    </p>
    <span
      v-if="overflowY > 0"
      aria-hidden="true"
      class="pointer-events-none absolute bottom-0 right-0 pl-8 transition-opacity duration-300"
      :class="isHovered ? 'opacity-0' : 'opacity-100'"
      :style="ellipsisStyle"
    >...</span>
  </div>
</template>
