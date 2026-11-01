<script setup>
import { milestones, milestoneThumbs } from '../../data/index.js'

const emit = defineEmits(['focus'])

// 全部用比例，實際像素由焦點寬 focusW 推導
const AXIS_X = 361 / 1163
const AXIS_Y = 369 / 756
const FOCUS_W_OF_VIEW = 344 / 1163
const FOCUS_ASPECT = 170 / 344
const MARKER_Y_OF_FOCUS_H = 142 / 170

const SIZE_RATIO = {
  focus: 1,
  near: 148 / 344,
  far: 106 / 344,
}
const STEP_OF_FOCUS = 114 / 344

// 左側水平距離（相對焦點寬）；垂直改為每張卡固定上或下其中一軌
const LEFT_X_RATIO = [0, -167 / 344, -216 / 344, -323 / 344]
const LEFT_Y_UP = -76 / 170
const LEFT_Y_DOWN = 96 / 170
const RIGHT_FIRST_OF_FOCUS = 172 / 344

function thumb(record) {
  const [, , title, , url, explicit] = record
  if (explicit) return explicit
  if (milestoneThumbs[title]) return milestoneThumbs[title]
  const id = String(url).match(/(?:youtu\.be\/|youtube\.com\/watch\?[^#]*v=)([\w-]{11})/)?.[1]
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '/assets/project-riso.png'
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function toTime(date) {
  const raw = String(date)
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return Date.parse(raw)
  if (/^\d{4}$/.test(raw)) return Date.parse(`${raw}-06-30`)
  return Number.NaN
}

const items = [...milestones]
  .map((record, i) => ({
    id: `${record[0]}-${i}`,
    date: record[0],
    category: record[1],
    title: record[2],
    description: record[3] || '',
    time: toTime(record[0]),
    image: thumb(record),
  }))
  .sort((a, b) => a.id.localeCompare(b.id))

function nearestIndex(now = Date.now()) {
  let best = 0
  let bestDiff = Infinity
  items.forEach((item, index) => {
    if (!Number.isFinite(item.time)) return
    const diff = Math.abs(item.time - now)
    if (diff < bestDiff) {
      bestDiff = diff
      best = index
    }
  })
  return best
}

const startIndex = nearestIndex()
const rail = ref(null)
const target = ref(startIndex)
const current = ref(startIndex)
const focusW = ref(344)
const focusH = ref(170)
const stepPx = ref(114)
const viewW = ref(1163)
const viewH = ref(756)

let raf = 0

const axisStyle = computed(() => ({
  left: `${AXIS_X * 100}%`,
}))

const markerStyle = computed(() => ({
  left: `${AXIS_X * 100}%`,
  top: `calc(${AXIS_Y * 100}% + ${MARKER_Y_OF_FOCUS_H * focusH.value}px)`,
  width: `${focusW.value * 10 / 344}px`,
  height: `${focusW.value * 10 / 344}px`,
}))

const focusIndex = computed(() => clamp(Math.round(current.value)))

function publishFocus() {
  const index = focusIndex.value
  emit('focus', {
    index,
    item: items[index],
    layout: {
      axisX: AXIS_X,
      axisY: AXIS_Y,
      focusW: focusW.value,
      focusH: focusH.value,
      viewW: viewW.value,
      viewH: viewH.value,
    },
  })
}

function measure() {
  viewW.value = rail.value?.clientWidth || 1163
  viewH.value = rail.value?.clientHeight || 756
  focusW.value = viewW.value * FOCUS_W_OF_VIEW
  focusH.value = focusW.value * FOCUS_ASPECT
  stepPx.value = focusW.value * STEP_OF_FOCUS
  publishFocus()
}

function clamp(value) {
  return Math.max(0, Math.min(items.length - 1, value))
}

function wake() {
  if (!raf) raf = requestAnimationFrame(tick)
}

function tick() {
  raf = 0
  const next = current.value + (target.value - current.value) * 0.14
  if (Math.abs(next - current.value) > 0.0005) {
    current.value = next
    raf = requestAnimationFrame(tick)
  } else {
    current.value = target.value
  }
  publishFocus()
}

function moveTo(value) {
  target.value = clamp(value)
  wake()
}

function go(index) {
  target.value = clamp(index)
  wake()
}

function goYear(year) {
  const y = String(year)
  const index = items.findIndex(item => String(item.date).startsWith(y))
  if (index >= 0) go(index)
}

function sizeAt(abs) {
  const fw = focusW.value
  const fh = focusH.value
  if (abs <= 1) {
    const t = 1 - abs
    const r = lerp(SIZE_RATIO.near, SIZE_RATIO.focus, t * t)
    return { width: fw * r, height: fh * r }
  }
  const t = 1 - smoothstep(1, 2.1, abs)
  const r = lerp(SIZE_RATIO.far, SIZE_RATIO.near, t)
  return { width: fw * r, height: fh * r }
}

function sampleLeftX(ad) {
  const last = LEFT_X_RATIO.length - 1
  if (ad <= last) {
    const i0 = Math.floor(ad)
    const i1 = Math.min(i0 + 1, last)
    return lerp(LEFT_X_RATIO[i0], LEFT_X_RATIO[i1], ad - i0)
  }
  return LEFT_X_RATIO[last] - (ad - last) * STEP_OF_FOCUS
}

function offsetAt(d, index) {
  const fw = focusW.value
  const fh = focusH.value
  if (Math.abs(d) < 1e-6) return { x: 0, y: 0 }

  if (d > 0) {
    const x = d <= 1
      ? d * RIGHT_FIRST_OF_FOCUS * fw
      : RIGHT_FIRST_OF_FOCUS * fw + (d - 1) * stepPx.value
    const y = -0.024 * fh * smoothstep(0.08, 0.9, d)
    return { x, y }
  }

  // 左側近卡：奇偶固定上／下；最左（約第 3 格起）回到中線
  const ad = Math.abs(d)
  const lane = index % 2 === 0 ? LEFT_Y_UP : LEFT_Y_DOWN
  const enter = smoothstep(0.05, 1.05, ad)
  const leaveFar = 1 - smoothstep(1.9, 2.85, ad)
  return {
    x: sampleLeftX(ad) * fw,
    y: lane * fh * enter * leaveFar,
  }
}

function styleOf(index) {
  const d = index - current.value
  const abs = Math.abs(d)
  const { width, height } = sizeAt(abs)
  const { x, y } = offsetAt(d, index)

  return {
    left: `${AXIS_X * 100}%`,
    top: `${AXIS_Y * 100}%`,
    width: `${width}px`,
    height: `${height}px`,
    opacity: String(1 - smoothstep(2.8, 5.5, abs)),
    zIndex: String(Math.round(50 - abs * 5)),
    transform: `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0)`,
  }
}

function onWheel(e) {
  e.preventDefault()
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  moveTo(target.value + delta / stepPx.value)
}

defineExpose({ go, goYear })

onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <section
    ref="rail"
    class="relative h-full w-full overflow-hidden bg-transparent select-none"
    @wheel.prevent="onWheel"
  >
    <div
      class="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-black/20 to-transparent"
      aria-hidden="true"
      :style="axisStyle"
    />

    <button
      v-for="(item, index) in items"
      :key="item.id"
      type="button"
      class="absolute cursor-pointer overflow-hidden border-0 bg-neutral-300 p-0 will-change-transform"
      :style="styleOf(index)"
      @click="go(index)"
    >
      <img
        :src="item.image"
        alt=""
        class="pointer-events-none block size-full object-cover"
        loading="lazy"
        referrerpolicy="no-referrer"
        draggable="false"
      >
    </button>

    <span
      class="pointer-events-none absolute -translate-x-1/2 bg-black"
      aria-hidden="true"
      :style="markerStyle"
    />
  </section>
</template>
