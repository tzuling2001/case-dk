<script setup>
import homeData from '../../../../assets/data/home.json'

// ===============================
// Props
// ===============================
const props = defineProps({
  items: { type: Array, default: () => [] },
  skipTo: { type: String, default: '' },
  /** 上方 sticky chrome 的高度，scrollTo 時要扣掉避免被蓋住 */
  scrollOffset: { type: Number, default: 0 },
})

// ===============================
// Constants
// ===============================
const PREVIEW_W = 280
const PREVIEW_ASPECT = 170 / 344
const { archive, birthday } = homeData.hero

const { $gsap: gsap } = useNuxtApp()
const { app } = useRuntimeConfig()
const asset = (path) => withBase(app.baseURL, path)

// ===============================
// Refs
// ===============================
const root = ref(null)
const previewShell = ref(null)
const previewClip = ref(null)
/** 底下留著的舊圖 */
const baseSrc = ref('')
/** 正在由上往下 clip 進來的新圖 */
const nextSrc = ref('')
const previewVisible = ref(false)
const previewPos = ref({ top: '0px', left: '0px' })

const previewH = PREVIEW_W * PREVIEW_ASPECT

// ===============================
// Derived
// ===============================
/** 入口是舊→新；List 沿用同樣順序分組 */
const groups = computed(() => {
  const map = new Map()

  for (const item of props.items) {
    const key = item.yearNum ?? item.year ?? '—'
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(item)
  }

  return [...map.entries()].map(([year, rows]) => ({ year, rows }))
})

// ===============================
// fn
// ===============================
let revealId = 0

function canHoverPreview() {
  return import.meta.client
    && matchMedia('(hover: hover) and (pointer: fine)').matches
    && !matchMedia('(prefers-reduced-motion: reduce)').matches
}

function formatDate(item) {
  if (item.day) return `${item.year}.${item.day}`
  return item.year || item.date || ''
}

/** 捲到元素的絕對位置，扣掉上方 sticky chrome 高度避免被蓋住 */
function scrollToAbsoluteTop(el, extraOffset = 0) {
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - props.scrollOffset - extraOffset
  window.scrollTo({ top, behavior: 'smooth' })
}

function scrollToId(id) {
  if (!id || !root.value) return
  const el = root.value.querySelector(`[data-milestone-id="${CSS.escape(String(id))}"]`)
  if (!el) return
  // 維持原本「置中」的手感
  scrollToAbsoluteTop(el, window.innerHeight / 2 - el.offsetHeight / 2)
}

function scrollToYear(year) {
  if (year == null || !root.value) return
  const el = root.value.querySelector(`[data-year="${CSS.escape(String(year))}"]`)
  scrollToAbsoluteTop(el)
}

function selectSkipTo() {
  if (!props.skipTo) return
  scrollToId(props.skipTo)
}

defineExpose({ scrollToYear, scrollToId })

const CURSOR_GAP = 28

function placePreview(clientX, clientY) {
  let left = clientX + CURSOR_GAP
  if (left + PREVIEW_W > window.innerWidth - 16) {
    left = clientX - PREVIEW_W - CURSOR_GAP
  }
  left = Math.max(16, left)

  const top = Math.max(
    12,
    Math.min(window.innerHeight - previewH - 12, clientY - previewH * 0.6),
  )

  previewPos.value = {
    top: `${top}px`,
    left: `${left}px`,
  }
}

function settleIncoming(src, token) {
  if (token !== revealId) return
  baseSrc.value = src
  nextSrc.value = ''
  if (previewClip.value) {
    gsap.set(previewClip.value, { clipPath: 'inset(0% 0% 100% 0%)' })
  }
}

function revealIncoming(src) {
  const el = previewClip.value
  const token = ++revealId
  if (!el) return

  gsap.killTweensOf(el)

  // 上一張若還在 clip 中，先落到 base，避免換圖時跳回更舊的底圖
  if (nextSrc.value && nextSrc.value !== src) {
    baseSrc.value = nextSrc.value
  }

  gsap.set(el, { clipPath: 'inset(0% 0% 100% 0%)' })
  nextSrc.value = src

  nextTick(() => {
    if (token !== revealId) return

    if (!canHoverPreview()) {
      gsap.set(el, { clipPath: 'inset(0% 0% 0% 0%)' })
      settleIncoming(src, token)
      return
    }

    // 舊圖留在 base；新圖在上層由上往下 clip 蓋上去
    gsap.fromTo(
      el,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.45,
        ease: 'power2.out',
        onComplete: () => settleIncoming(src, token),
      },
    )
  })
}

function onRowMove(e) {
  if (!previewVisible.value) return
  if (!import.meta.client || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
  placePreview(e.clientX, e.clientY)
}

function onRowEnter(item, e) {
  if (!item.image) return
  if (!import.meta.client || !matchMedia('(hover: hover) and (pointer: fine)').matches) return

  placePreview(e.clientX, e.clientY)

  const shell = previewShell.value
  const current = nextSrc.value || baseSrc.value
  if (previewVisible.value && current === item.image) return

  // 第一次：底圖直接放上，整個框由上往下打開
  if (!previewVisible.value) {
    revealId += 1
    if (previewClip.value) {
      gsap.killTweensOf(previewClip.value)
      gsap.set(previewClip.value, { clipPath: 'inset(0% 0% 100% 0%)' })
    }
    nextSrc.value = ''
    baseSrc.value = item.image
    previewVisible.value = true

    if (shell) {
      gsap.killTweensOf(shell)
      if (!canHoverPreview()) {
        gsap.set(shell, { clipPath: 'inset(0% 0% 0% 0%)' })
      } else {
        gsap.fromTo(
          shell,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power2.out' },
        )
      }
    }
    return
  }

  // 之後換列：舊圖留著，新圖 clip 蓋上來
  if (shell) gsap.set(shell, { clipPath: 'inset(0% 0% 0% 0%)' })
  revealIncoming(item.image)
}

function onRowLeave() {
  const shell = previewShell.value
  const clip = previewClip.value
  previewVisible.value = false
  revealId += 1

  if (clip) gsap.killTweensOf(clip)
  if (!shell) return

  gsap.killTweensOf(shell)

  const clear = () => {
    baseSrc.value = ''
    nextSrc.value = ''
    if (clip) gsap.set(clip, { clipPath: 'inset(0% 0% 100% 0%)' })
  }

  if (!canHoverPreview()) {
    gsap.set(shell, { clipPath: 'inset(0% 0% 100% 0%)' })
    clear()
    return
  }

  gsap.to(shell, {
    clipPath: 'inset(0% 0% 100% 0%)',
    duration: 0.28,
    ease: 'power2.in',
    onComplete: clear,
  })
}

function onListScroll() {
  if (!previewVisible.value) return
  onRowLeave()
}

// ===============================
// Lifecycle
// ===============================
onMounted(async () => {
  await nextTick()

  if (previewShell.value) {
    gsap.set(previewShell.value, { clipPath: 'inset(0% 0% 100% 0%)' })
  }
  if (previewClip.value) {
    gsap.set(previewClip.value, { clipPath: 'inset(0% 0% 100% 0%)' })
  }

  window.addEventListener('scroll', onListScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onListScroll)
  if (previewShell.value) gsap.killTweensOf(previewShell.value)
  if (previewClip.value) gsap.killTweensOf(previewClip.value)
})
</script>

<template>
  <div
    ref="root"
    class="relative min-h-screen w-full bg-white font-helvetica text-black pt-[72px]"
  >
    <!-- skip to：sticky 不擋列表；底部熱區接 hover，面板再滑上來 -->
    <div
      class="group pointer-events-none sticky top-0 z-50 h-screen w-full"
    >
      <!-- 底部熱區：面板藏在畫面外時仍要接得到 hover；面板不用 group-hover:，觸控裝置才能點熱區叫出來 -->
      <div
        class="pointer-events-auto absolute inset-x-0 bottom-0 h-24"
        aria-hidden="true"
      />
      <div class="pointer-events-auto absolute inset-x-0 bottom-0 w-full bg-gradient-to-t from-white from-70% to-transparent transition-transform duration-300 ease-out translate-y-full [.group:hover_&]:translate-y-0">
        <div class="mx-6 flex items-center justify-between pb-[52px] text-xs md:mx-[4.9%] md:pb-[6.5svh] md:text-sm">
          <p>{{ archive }}</p>
          <button
            type="button"
            class="relative flex transition-all duration-500 h-8 w-[104px] items-center justify-center rounded-full border border-black bg-white text-xl leading-none md:h-[37px] md:w-[123px] md:text-2xl hover:bg-black hover:text-white touch:opacity-60"
            aria-label="快速跳轉至指定里程碑"
            @click="selectSkipTo"
          >
            Skip
            <img
              :src="asset('/assets/hero/scroll-arrow.svg')"
              alt=""
              width="18"
              height="6"
              class="absolute left-1/2 top-full mt-[17px] -translate-x-1/2 brightness-0"
            >
          </button>
          <p>{{ birthday }}</p>
        </div>
      </div>
    </div>

    <!--
      右側鈴蘭（Figma 25:964）：從第一條線開始往下重複，右緣對齊橫線末端
      要放在列表外層：列表每一列是 difference 混色，同一層有底圖時黑字會消失
      top 192px＝上方留白 72＋40、年份 56、間距 24
    -->
    <div
      class="lily pointer-events-none absolute bottom-10 right-16 top-[192px] w-[20.2vw] opacity-[.16]"
      :style="{ backgroundImage: `url(${asset('/assets/milestone/lily-stem.webp')})` }"
      aria-hidden="true"
    />

    <!-- timeline -->
    <div
      class="relative z-10 mt-[-100vh] mx-auto px-10 py-10 md:px-16"
      @mouseleave="onRowLeave"
    >
      <section
        v-for="group in groups"
        :key="group.year"
        :data-year="group.year"
        class="mb-16 last:mb-0"
      >
        <h2 class="mb-6 text-[48px] font-medium leading-none tracking-tight md:text-[56px]">
          {{ group.year }}
        </h2>

        <ul class="border-t border-black/20">
          <li
            v-for="item in group.rows"
            :key="item.id"
            :data-milestone-id="item.id"
            class="border-b border-black/20 hover:bg-black transition-all duration-500 mix-blend-difference text-black hover:text-white hover:px-4"
            @mouseenter="onRowEnter(item, $event)"
            @mousemove="onRowMove"
          >
            <component
              :is="item.url ? 'a' : 'div'"
              :href="item.url || undefined"
              :target="item.url ? '_blank' : undefined"
              :rel="item.url ? 'noopener noreferrer' : undefined"
              class="grid grid-cols-[110px_minmax(0,1fr)_minmax(0,1.1fr)] gap-6 py-4 md:grid-cols-[150px_minmax(0,1fr)_minmax(0,1.15fr)] md:gap-10"
            >
              <span class="shrink-0 tabular-nums">{{ formatDate(item) }}</span>
              <span class="min-w-0 whitespace-pre-line">{{ item.description }}</span>
              <span class="min-w-0 whitespace-pre-line">{{ item.title }}</span>
            </component>
          </li>
        </ul>
      </section>
    </div>

    <!-- 外層定位；shell 管進出場；base 留舊圖，clip 層蓋新圖 -->
    <div
      class="pointer-events-none fixed z-40"
      :style="{
        top: previewPos.top,
        left: previewPos.left,
        width: `${PREVIEW_W}px`,
        height: `${previewH}px`,
      }"
      aria-hidden="true"
    >
      <div
        ref="previewShell"
        class="relative size-full overflow-hidden bg-neutral-200"
      >
        <img
          v-if="baseSrc"
          :src="baseSrc"
          alt=""
          class="absolute inset-0 block size-full object-cover"
          draggable="false"
        >
        <div
          ref="previewClip"
          class="absolute inset-0 size-full overflow-hidden"
        >
          <img
            v-if="nextSrc"
            :src="nextSrc"
            alt=""
            class="block size-full object-cover"
            draggable="false"
          >
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 每張維持設計稿比例 235×384（寬 20.2vw） */
.lily {
  background-repeat: repeat-y;
  background-size: 100% 33vw;
}
</style>
