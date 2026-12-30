<script setup>
import chevronSrc from '../../assets/image/memories/scroll-chevron.svg'

const props = defineProps({
  items: { type: Array, default: () => [] },
  titleWords: { type: Array, default: () => [] },
  sectionId: { type: String, default: 'memories' },
  hasMore: { type: Boolean, default: false },
  loadingMore: { type: Boolean, default: false },
  nextTo: { type: String, default: '' },
  nextLabel: { type: String, default: '' },
})

const emit = defineEmits(['loadMore'])

const { $gsap: gsap, $ScrollTrigger: ScrollTrigger } = useNuxtApp()

const items = computed(() => props.items.map(item => ({
  ...item,
  url: isSafeHref(item.url) ? item.url : '#',
  image: isSafeHref(item.image) ? item.image : '',
})))

const section = ref(null)
const grid = ref(null)
const sentinel = ref(null)
const endSentinel = ref(null)

const barVisible = ref(true)
const atEnd = ref(false)
const SCROLL_END_MS = 200
const LOAD_MORE_DEBOUNCE_MS = 180
const END_DETECT_DEBOUNCE_MS = 160
let barIdleTimer = null
let loadMoreTimer = null
let endDetectTimer = null

const safeNextTo = computed(() => (props.nextTo && isSafeHref(props.nextTo) ? props.nextTo : ''))
const showNextLink = computed(() => atEnd.value && !!safeNextTo.value && !!props.nextLabel)

function clearUiTimers() {
  clearTimeout(barIdleTimer)
  clearTimeout(loadMoreTimer)
  clearTimeout(endDetectTimer)
  barIdleTimer = null
  loadMoreTimer = null
  endDetectTimer = null
}

function showBar() {
  barVisible.value = true
}

function hideBar() {
  barVisible.value = false
}

function onScroll() {
  hideBar()
  clearTimeout(barIdleTimer)
  barIdleTimer = setTimeout(showBar, SCROLL_END_MS)
}

function bindBarActivity() {
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('scroll', onScroll, { passive: true, capture: true })
}

function unbindBarActivity() {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('scroll', onScroll, { capture: true })
  clearUiTimers()
}

function onScrollClick() {
  window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' })
}

/** 觸發位置到了：通知父層把下一批資料送進來。元件本身不抓資料。 */
function requestMore() {
  if (!props.hasMore || props.loadingMore) return
  emit('loadMore', { offset: items.value.length })
}

function requestMoreDebounced() {
  clearTimeout(loadMoreTimer)
  loadMoreTimer = setTimeout(requestMore, LOAD_MORE_DEBOUNCE_MS)
}

function detectAtEnd() {
  if (props.hasMore || props.loadingMore) {
    atEnd.value = false
    return
  }
  const marker = endSentinel.value
  if (!marker) {
    atEnd.value = false
    return
  }
  const rect = marker.getBoundingClientRect()
  atEnd.value = rect.top <= window.innerHeight + 8
}

function detectAtEndDebounced() {
  clearTimeout(endDetectTimer)
  endDetectTimer = setTimeout(detectAtEnd, END_DETECT_DEBOUNCE_MS)
}

function observeEnd() {
  endObserver?.disconnect()
  endObserver = null
  if (!import.meta.client || !endSentinel.value) return

  endObserver = new IntersectionObserver(() => {
    detectAtEndDebounced()
  }, { rootMargin: '8px 0px' })
  endObserver.observe(endSentinel.value)
}

let ctx
const animatedIds = new Set()
let observer = null
let endObserver = null

function cardId(card) {
  return card.getAttribute('data-memory-id')
}

function animateCards(cards) {
  if (!cards.length) return

  gsap.set(cards, { opacity: 0, y: 20 })
  ScrollTrigger.batch(cards, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    },
  })
}

function setupMotion() {
  ctx?.revert()
  ctx = null
  animatedIds.clear()

  const root = section.value
  const gridEl = grid.value
  if (!root || !gridEl || !items.value.length) return

  ctx = gsap.context(() => {
    const cards = [...gridEl.querySelectorAll('[data-memory-card]')]
    animateCards(cards)
    cards.forEach(card => animatedIds.add(cardId(card)))

    // 欄縫線：由上往下長；只錯開 start，end 對齊內容底，避免滾到底仍長不滿
    const lines = [...gridEl.querySelectorAll('[data-gutter-line]')]
      .filter(line => getComputedStyle(line).display !== 'none')

    lines.forEach((line, i) => {
      const lag = i * 140
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: gridEl,
            start: `top+=${lag} 80%`,
            end: 'bottom bottom',
            scrub: 0.45,
          },
        },
      )
    })
  }, root)
}

function appendMotion() {
  const gridEl = grid.value
  if (!gridEl) return

  if (!ctx) {
    setupMotion()
    return
  }

  const newCards = [...gridEl.querySelectorAll('[data-memory-card]')]
    .filter(card => !animatedIds.has(cardId(card)))

  ctx.add(() => {
    animateCards(newCards)
  })
  newCards.forEach(card => animatedIds.add(cardId(card)))
  ScrollTrigger.refresh()
}

function isAppend(next, prev) {
  if (!prev?.length || next.length < prev.length) return false
  return prev.every((item, index) => item.id === next[index]?.id)
}

function observeSentinel() {
  observer?.disconnect()
  observer = null
  if (!import.meta.client || !sentinel.value) return

  observer = new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting)) requestMoreDebounced()
  }, { rootMargin: '320px 0px' })
  observer.observe(sentinel.value)
}

function maybeFillViewport() {
  if (!props.hasMore || props.loadingMore || !sentinel.value) return
  const rect = sentinel.value.getBoundingClientRect()
  if (rect.top < window.innerHeight + 320) requestMoreDebounced()
}

onMounted(async () => {
  await nextTick()
  setupMotion()
  observeSentinel()
  maybeFillViewport()
  bindBarActivity()
  window.addEventListener('scroll', detectAtEndDebounced, { passive: true })
  document.addEventListener('scroll', detectAtEndDebounced, { passive: true, capture: true })
  observeEnd()
  detectAtEnd()
})

watch(items, async (next, prev) => {
  await nextTick()
  if (isAppend(next, prev) && ctx) appendMotion()
  else setupMotion()
  observeSentinel()
  maybeFillViewport()
  observeEnd()
  detectAtEndDebounced()
})

watch(() => [props.hasMore, props.loadingMore], async () => {
  await nextTick()
  observeSentinel()
  maybeFillViewport()
  observeEnd()
  detectAtEndDebounced()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  endObserver?.disconnect()
  endObserver = null
  ctx?.revert()
  ctx = null
  animatedIds.clear()
  unbindBarActivity()
  window.removeEventListener('scroll', detectAtEndDebounced)
  document.removeEventListener('scroll', detectAtEndDebounced, { capture: true })
  clearUiTimers()
})
</script>

<template>
  <section
    :id="sectionId"
    ref="section"
    class="relative min-h-screen bg-white font-roboto text-black"
  >
    <!-- 固定在視窗底部：捲動中收合，停止捲動後再顯示 -->
    <div
      class="pointer-events-none fixed inset-x-0 bottom-0 z-30 w-full pt-16 transition-transform duration-300 ease-out motion-reduce:transition-none"
      :class="barVisible ? 'translate-y-0' : 'translate-y-full'"
      :inert="!barVisible"
      style="background: linear-gradient(to top, #fff 0%, rgba(255,255,255,0.92) 45%, rgba(255,255,255,0.55) 72%, rgba(255,255,255,0) 100%)"
    >
      <div
        class="flex items-center justify-between px-6 pb-10 font-roboto font-light text-xs text-black md:px-[4.9%] md:pb-12 md:text-sm"
      >
        <p>Dokyeom <br class="md:hidden">Archive</p>
        <NuxtLink
          v-if="showNextLink"
          :to="safeNextTo"
          class="pointer-events-auto relative flex h-8 min-w-[104px] items-center justify-center rounded-full border border-black px-4 text-xl leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-[37px] md:min-w-[123px] md:text-2xl touch:opacity-60"
        >
          {{ nextLabel }}
        </NuxtLink>
        <button
          v-else
          type="button"
          class="pointer-events-auto relative flex h-8 w-[104px] items-center justify-center rounded-full border border-black text-xl leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-[37px] md:w-[123px] md:text-2xl touch:opacity-60"
          @click="onScrollClick"
        >
          Scroll
          <img
            :src="chevronSrc"
            alt=""
            width="18"
            height="6"
            class="absolute left-1/2 top-full mt-[17px] -translate-x-1/2 animate-scroll-hint motion-reduce:animate-none"
            draggable="false"
            aria-hidden="true"
          >
        </button>
        <p>1997.02.18</p>
      </div>
    </div>

    <div class="relative z-10 mx-auto pt-28">
      <div
        ref="grid"
        class="relative grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      >
        <!-- 欄縫：高度跟內容走，不另外撐高 -->
        <div
          class="pointer-events-none absolute inset-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          aria-hidden="true"
        >
          <div class="relative">
            <span
              data-gutter-line
              class="absolute right-0 top-0 h-full w-px origin-top bg-black"
            />
          </div>
          <div class="relative">
            <span
              data-gutter-line
              class="absolute right-0 top-0 h-full w-px origin-top bg-black max-md:hidden"
            />
          </div>
          <div class="relative hidden md:block">
            <span
              data-gutter-line
              class="absolute right-0 top-0 h-full w-px origin-top bg-black max-lg:hidden"
            />
          </div>
          <div class="hidden lg:block" />
        </div>

        <h1
          class="col-span-2 mb-10 grid grid-cols-2 text-[clamp(32px,4vw,48px)] font-normal leading-none md:col-span-3 md:grid-cols-3 lg:col-span-4 lg:grid-cols-4"
        >
          <span
            v-for="(word, index) in titleWords"
            :key="index"
            class="px-4"
          >{{ word }}</span>
        </h1>

        <article
          v-for="item in items"
          :key="item.id"
          data-memory-card
          :data-memory-id="item.id"
          class="min-w-0 px-4 pb-12 will-change-transform"
        >
          <p class="mb-1.5 text-xs leading-none">{{ item.date }}</p>
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="block aspect-[264/147] overflow-hidden bg-neutral-200 transition-opacity hover:opacity-80 touch:opacity-60"
          >
            <img
              v-if="item.image"
              :src="item.image"
              alt=""
              class="size-full object-cover"
              loading="lazy"
              referrerpolicy="no-referrer"
              draggable="false"
            >
            <span class="sr-only">{{ item.title }}（另開新頁）</span>
          </a>
          <div class="mt-1.5 flex justify-between gap-2 text-[11px] font-light leading-none">
            <span class="min-w-0 truncate">{{ item.title }}</span>
            <span class="shrink-0 text-right">{{ item.original }}</span>
          </div>
        </article>

        <div
          v-if="hasMore || loadingMore"
          class="col-span-2 flex flex-col items-center px-4 pb-4 md:col-span-3 lg:col-span-4"
        >
          <div
            ref="sentinel"
            class="h-px w-full"
            aria-hidden="true"
          />
          <p
            v-if="loadingMore"
            class="pt-2 text-xs font-light"
            aria-live="polite"
          >
            Loading
          </p>
          <button
            v-else
            type="button"
            class="mt-2 flex h-8 items-center justify-center rounded-full border border-black px-5 text-sm font-light leading-none touch:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            @click="requestMore"
          >
            Load more
          </button>
        </div>

        <div
          ref="endSentinel"
          class="col-span-2 h-px w-full md:col-span-3 lg:col-span-4"
          aria-hidden="true"
        />
      </div>
    </div>
  </section>
</template>
