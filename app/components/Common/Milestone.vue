<script setup>
const EMPTY_COPY = { brand: '', zh: '', description: '', year: '', day: '', yearNum: null }

const route = useRoute()
const router = useRouter()
const supabase = useSupabase()
const { settings } = useSiteSettings()
const { $ScrollTrigger: ScrollTrigger } = useNuxtApp()

// ===============================
// Refs
// ===============================
const overview = ref(null)
const list = ref(null)
const chrome = ref(null)
const active = ref(null)
const items = ref([])
const chromeHeight = ref(0)

let chromeResizeObserver = null

/** sticky chrome 的實際高度，讓底下的 timeline 往上疊進去（抵消 sticky 佔位） */
const timelinePullStyle = computed(() => {
  if (!chromeHeight.value) return undefined
  return { marginTop: `-${chromeHeight.value}px` }
})

// ===============================
// Data（後台 timeline 設定 + 共用 milestones）
// ===============================
const timeline = computed(() => settings.value.timeline || {})
const marks = computed(() => timeline.value.marks || {})
const views = ['list', 'overview']
const years = computed(() => timeline.value.years || [])
const skipTo = computed(() => timeline.value.skipTo || '')

const activeView = computed(() => route.query.type || 'overview')

// ===============================
// Derived（焦點內容，供 YearGrid 顯示用）
// ===============================
/** active 只在 overview 經 Child/TimeLine 的 @focus 更新；切到 list 時 selectView 會重置為 null */
const copy = computed(() => {
  const item = active.value
  if (!item) return EMPTY_COPY

  return {
    brand: item.brand,
    zh: item.zh,
    description: item.description || '',
    year: item.year,
    day: item.day,
    yearNum: item.yearNum,
  }
})

// ===============================
// Fetch（SSR／generate 階段就拉好，首頁 HTML 直接含資料）
// ===============================
function mapMilestoneRow(row) {
  const { time, year, day, yearNum } = parseMilestoneDate(row.date)
  const { brand, zh } = parseMilestoneTitle(row.title)
  const url = isSafeHref(row.url) ? row.url : ''
  const coverImg = isSafeHref(row.cover_img) ? row.cover_img : ''

  return {
    id: row.id,
    date: row.date,
    category: row.category || '',
    title: row.title || '',
    description: row.description || '',
    url,
    time,
    year,
    day,
    yearNum,
    brand,
    zh,
    image: coverImg || '/assets/project-riso.png',
  }
}

const { data: milestoneRows } = await useAsyncData(
  'milestones',
  async () => {
    const { data, error } = await supabase
      .from('milestones')
      .select('id, date, category, title, description, url, cover_img')
      .order('date', { ascending: true })
      .order('sort_order', { ascending: false })
    if (error) throw error
    return data || []
  },
  { default: () => [] },
)

watch(milestoneRows, (rows) => {
  items.value = (rows || []).map(mapMilestoneRow)
}, { immediate: true })

// ===============================
// fn
// ===============================
function onFocus(payload) {
  active.value = payload.item
}

function scrollMilestoneToTop() {
  const el = document.getElementById('milestone')
  if (!el) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY,
    behavior: reduceMotion ? 'auto' : 'smooth',
  })
}

async function selectView(label) {
  const type = String(label).toLowerCase()
  if (String(route.query.type || '').toLowerCase() === type) return

  active.value = null
  await router.replace({
    query: { ...route.query, type },
    hash: route.hash,
  })
  // 等新檢視掛上、ScrollTrigger 重量後再捲，否則會停在舊高度的位置
  await nextTick()
  ScrollTrigger.refresh()
  scrollMilestoneToTop()
}

function selectYear(year) {
  if (activeView.value === 'overview') {
    overview.value?.scrollToYear(year)
    return
  }
  list.value?.scrollToYear(year)
}

// chromeHeight 會改變 timeline 的 marginTop，要等畫面套用後再 refresh，否則 ScrollTrigger 量到的是舊版面
async function syncChromeHeight() {
  const height = Math.round(chrome.value?.getBoundingClientRect().height ?? 0)
  if (height === chromeHeight.value) return
  chromeHeight.value = height
  await nextTick()
  ScrollTrigger.refresh()
}

watch(activeView, async () => {
  await nextTick()
  ScrollTrigger.refresh()
})

onMounted(async () => {
  await nextTick()
  await syncChromeHeight()
  ScrollTrigger.refresh()

  if (chrome.value && typeof ResizeObserver !== 'undefined') {
    chromeResizeObserver = new ResizeObserver(syncChromeHeight)
    chromeResizeObserver.observe(chrome.value)
  }
})

onBeforeUnmount(() => {
  chromeResizeObserver?.disconnect()
  chromeResizeObserver = null
})
</script>

<template>
    <div class="relative w-full font-helvetica text-black">
        <!--
          sticky 只負責「釘在視窗」；高度用 calc 扣掉 header，內層用 h-full，
          不要再套第二層 h-screen，否則 absolute bottom 會對到溢出去的 100vh。
        -->
        <div
            ref="chrome"
            class="sticky top-0 z-50 w-full h-fit flex items-start justify-between gap-8 px-10 pt-[96px] pb-6 md:px-16 bg-gradient-to-b from-white from-[50%] to-transparent"
        >
            <!-- marks of years -->
            <div class="flex flex-col gap-5">
                <CommonMarksOfYears
                :prefix="marks.prefix"
                :years="marks.count"
                :suffix="marks.suffix"
                />

                <nav
                class="pointer-events-auto flex items-center gap-8 text-lg font-light"
                aria-label="時間軸檢視"
                >
                <button
                    v-for="label in views"
                    :key="label"
                    type="button"
                    class="inline-flex items-center gap-2.5 transition-opacity hover:opacity-60"
                    :aria-current="activeView === label ? 'page' : undefined"
                    :class="activeView === label ? 'opacity-100' : 'opacity-40'"
                    @click="selectView(label)"
                >
                    <span class="size-1.5 shrink-0 bg-black" aria-hidden="true" />
                    <span class="capitalize">{{ label }}</span>
                </button>
                </nav>
            </div>
            <!-- year grid  -->
            <div class="pointer-events-auto">
                <CommonYearGrid
                  :years="years"
                  :active-year="copy.yearNum"
                  @select="selectYear"
                />
            </div>
        </div>
        <!-- 往上疊進 sticky chrome 佔位，高度由 ResizeObserver 量測 -->
        <div v-if="activeView === 'overview'" :style="timelinePullStyle">
            <CommonViewMilestoneOverview
            ref="overview"
            :items="items"
            :skip-to="skipTo"
            @focus="onFocus"
            />
        </div>
        <CommonViewMilestoneList
        v-else
        ref="list"
        :items="items"
        :skip-to="skipTo"
        :scroll-offset="chromeHeight"
        />
    </div>
</template>
