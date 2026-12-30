<script setup>
// ===============================
// Props / Emits
// ===============================
const props = defineProps({
  items: { type: Array, default: () => [] },
})

const emit = defineEmits(['focus', 'ready', 'select'])

// ===============================
// Constants
// ===============================
// 單位都是 vw，直接對目前螢幕寬
const FOCUS_W = 30
const FOCUS_H = 15

const SIZE_W = {
  focus: FOCUS_W,
  near: 13,
  far: 9,
}
const STEP = 10

// 左側水平距離；垂直改為每張卡固定上或下其中一軌
const LEFT_X = [0, -15, -19, -28]
const LEFT_Y_UP = -7
const LEFT_Y_DOWN = 8
const RIGHT_FIRST = 15

// ===============================
// Helpers（純數學，無狀態）
// ===============================
function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function vw(value) {
  return `${value}vw`
}

// ===============================
// Refs / State
// ===============================
const items = computed(() => props.items || [])
const target = ref(0)
const current = ref(0)

let raf = 0

const focusIndex = computed(() => clamp(Math.round(current.value)))

// ===============================
// fn（焦點移動與對外 API）
// ===============================
function publishFocus() {
  const index = focusIndex.value
  emit('focus', {
    index,
    item: items.value[index] || null,
  })
}

function clamp(value) {
  const max = Math.max(0, items.value.length - 1)
  return Math.max(0, Math.min(max, value))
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

// active 那張有連結就照 <a> 開新分頁；其他張先移到焦點
// 位置由捲動進度決定，所以交給父層捲過去；只改這裡的 current，下次捲動就會彈回原位
function onCardClick(event, index) {
  if (index === focusIndex.value) return
  event.preventDefault()
  emit('select', index)
}

const cardAttrs = (item) =>
  item.url
    ? { href: item.url, target: '_blank', rel: 'noopener noreferrer', draggable: 'false' }
    : { type: 'button' }

function indexOfYear(year) {
  const y = String(year)
  return items.value.findIndex(item => String(item.date).startsWith(y))
}

function indexOfId(id) {
  const targetId = String(id)
  return items.value.findIndex(item => String(item.id) === targetId)
}

function goYear(year) {
  const index = indexOfYear(year)
  if (index >= 0) go(index)
}

function goId(id) {
  const index = indexOfId(id)
  if (index >= 0) go(index)
}

const itemCount = computed(() => items.value.length)

function setProgress(progress) {
  // 由 ScrollTrigger scrub 驅動：捲動本身已經是平滑的來源，這裡直接同步、
  // 不要再疊加 tick() 的緩動，否則快速滾動時卡片位置會明顯落後、不順暢
  cancelAnimationFrame(raf)
  raf = 0
  const max = Math.max(0, items.value.length - 1)
  const value = clamp(progress * max)
  target.value = value
  current.value = value
  publishFocus()
}

// ===============================
// fn（卡片位置／大小推算，供 styleOf 組合）
// ===============================
function sizeAt(abs) {
  if (abs <= 1) {
    const t = 1 - abs
    return lerp(SIZE_W.near, SIZE_W.focus, t * t)
  }
  const t = 1 - smoothstep(1, 2.1, abs)
  return lerp(SIZE_W.far, SIZE_W.near, t)
}

function sampleLeftX(ad) {
  const last = LEFT_X.length - 1
  if (ad <= last) {
    const i0 = Math.floor(ad)
    const i1 = Math.min(i0 + 1, last)
    return lerp(LEFT_X[i0], LEFT_X[i1], ad - i0)
  }
  return LEFT_X[last] - (ad - last) * STEP
}

function offsetAt(d, index) {
  if (Math.abs(d) < 1e-6) return { x: 0, y: 0 }

  if (d > 0) {
    const x = d <= 1
      ? d * RIGHT_FIRST
      : RIGHT_FIRST + (d - 1) * STEP
    return {
      x,
      y: -0.4 * smoothstep(0.08, 0.9, d),
    }
  }

  // 左側近卡：奇偶固定上／下；最左（約第 3 格起）回到中線
  const ad = Math.abs(d)
  const lane = index % 2 === 0 ? LEFT_Y_UP : LEFT_Y_DOWN
  const enter = smoothstep(0.05, 1.05, ad)
  const leaveFar = 1 - smoothstep(1.9, 2.85, ad)
  return {
    x: sampleLeftX(ad),
    y: lane * enter * leaveFar,
  }
}

function styleOf(index) {
  const d = index - current.value
  const abs = Math.abs(d)
  const { x, y } = offsetAt(d, index)

  return {
    width: vw(sizeAt(abs)),
    aspectRatio: `${FOCUS_W} / ${FOCUS_H}`,
    left: `calc(31vw + ${vw(x)})`,
    marginTop: vw(y),
    opacity: String(1 - smoothstep(4, 6, abs)),
    // 完全透明的卡片不能點
    pointerEvents: abs < 6 ? undefined : 'none',
    zIndex: String(Math.round(50 - abs * 5)),
    transform: 'translate3d(-50%, -50%, 0)',
  }
}

// ===============================
// fn（items 更新時的初始化）
// ===============================
async function syncItems(list) {
  if (!list.length) {
    target.value = 0
    current.value = 0
    publishFocus()
    return
  }

  // 里程碑由 ScrollTrigger progress 驅動，不在資料進來時改寫焦點（先前 nearestIndex 會跳到最末筆）
  // 等畫面渲染後才通知父層：若在 setup 當下就送出，伺服器的 HTML 會有日期、瀏覽器初次渲染卻沒有，造成 hydration 不一致
  await nextTick()
  publishFocus()
  emit('ready', list.length)
}

defineExpose({ go, goYear, goId, indexOfYear, indexOfId, itemCount, setProgress })

watch(items, list => syncItems(list), { immediate: true })

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
})
</script>

<template>
  <section class="relative h-full w-full overflow-hidden">
    <component
      :is="item.url ? 'a' : 'button'"
      v-for="(item, index) in items"
      :key="item.id"
      v-bind="cardAttrs(item)"
      class="absolute left-[31vw] top-1/2 cursor-pointer overflow-hidden border-0 bg-neutral-300 p-0 will-change-transform"
      :style="styleOf(index)"
      @click="onCardClick($event, index)"
    >
      <img
        :src="item.image"
        alt=""
        class="pointer-events-none block size-full object-cover"
        loading="lazy"
        referrerpolicy="no-referrer"
        draggable="false"
      >
    </component>
  </section>
</template>
