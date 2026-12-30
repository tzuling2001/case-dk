<script setup>
const EMPTY_COPY = { brand: '', zh: '', description: '', year: '', day: '', yearNum: null }

const route = useRoute()
const router = useRouter()
const supabase = useSupabase()
const { settings } = useSiteSettings()
const { app } = useRuntimeConfig()
const { $ScrollTrigger: ScrollTrigger } = useNuxtApp()

// ===============================
// Refs
// ===============================
const root = ref(null)
const overview = ref(null)
const list = ref(null)
const chrome = ref(null)
const active = ref(null)
const items = ref([])
const chromeHeight = ref(0)
/** sticky chrome 釘住的位置（手機扣掉 Header 高度，桌面為 0） */
const chromeTop = ref(0)
/** 手機 List 目前捲到的年份 */
const listYear = ref(null)
// 靜態 HTML 一律輸出桌面版型，掛載後才依螢幕寬度切換成手機版
const isMobile = useMediaQuery('(max-width: 767.98px)')
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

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

const mobileItems = computed(() => mobileListItems(items.value))
const isMobileList = computed(() => isMobile.value && activeView.value !== 'overview')
const activeYear = computed(() => (isMobileList.value ? listYear.value : copy.value.yearNum))
// 手機 List 只有部分項目，沒有資料的年份不能點
const availableYears = computed(() =>
  isMobileList.value ? [...new Set(mobileItems.value.map((item) => item.yearNum))] : null,
)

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
    image: withBase(app.baseURL, milestoneCover(coverImg)),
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

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

/** 切換檢視並捲回里程碑開頭；兩種檢視高度差很多，不捲回去會停在舊高度的位置 */
async function selectView(label, behavior = 'smooth') {
  const type = String(label).toLowerCase()
  if (String(route.query.type || '').toLowerCase() === type) return

  active.value = null
  await router.replace({
    query: { ...route.query, type },
    hash: route.hash,
  })
  // 新檢視掛上後，下方的 watch 與各檢視會重新量測（ScrollTrigger.refresh），平滑捲動若已開始會被中斷，所以等量測完再捲
  await nextTick()
  await nextFrame()
  await nextFrame()
  root.value?.scrollIntoView({ behavior: reducedMotion.value ? 'auto' : behavior })
}

// 手機的 List 比 Overview 短很多，平滑捲動會經過小夜曲，所以直接跳
const selectMobileView = (label) => selectView(label, 'auto')

// SKIP 的目標不在手機 List 裡：切到 Overview 再跳過去
async function skipToOverview() {
  await selectMobileView('overview')
  overview.value?.scrollToId(skipTo.value, 'auto')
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
  if (chrome.value) chromeTop.value = parseFloat(getComputedStyle(chrome.value).top) || 0
  const height = Math.round(chrome.value?.getBoundingClientRect().height ?? 0)
  if (height === chromeHeight.value) return
  chromeHeight.value = height
  await nextTick()
  ScrollTrigger.refresh()
}

watch([activeView, isMobile], async () => {
  await nextTick()
  await syncChromeHeight()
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
    <div ref="root" class="relative w-full bg-bgc-mist font-roboto text-black md:bg-transparent">
        <!-- 手機版區塊頂端的粗線；不佔高度，sticky 的計算才不會多出一段 -->
        <div class="absolute inset-x-8 top-0 z-[51] h-[3px] bg-black md:hidden" aria-hidden="true" />
        <!-- 手機版 List：chrome 釘在 Header 下方，用底色蓋住 Header 那一條，清單才不會從後面透出來 -->
        <div v-if="isMobileList" class="sticky top-0 z-[49] -mb-header h-header bg-bgc-mist" aria-hidden="true" />
        <!--
          手機：top 扣掉 Header 高度，padding-top 只對應設計稿間距；桌面：釘在頂端，白色漸層底會延伸到 Header 後面
          sticky 只負責「釘在視窗」；高度用 calc 扣掉 header，內層用 h-full，
          不要再套第二層 h-screen，否則 absolute bottom 會對到溢出去的 100vh。
        -->
        <div
            ref="chrome"
            class="sticky top-header z-50 w-full h-fit md:top-0 flex flex-col items-stretch justify-between gap-2.5 px-8 pt-[23px] pb-5 md:flex-row md:items-start md:gap-8 md:px-16 md:pb-6 md:pt-[96px] md:bg-gradient-to-b md:from-white md:to-transparent"
            :class="[
              isMobileList ? 'bg-gradient-to-b from-bgc-mist from-[88%] to-transparent' : '',
              // Overview 的圖片會排到這層底下，不能擋住點擊；年份與檢視按鈕各自有 pointer-events-auto
              activeView === 'overview' ? 'pointer-events-none' : '',
              // List 會從底下捲過，白底要蓋到「List／Overview」那一行以下，年份大字才不會透出來
              activeView === 'overview' ? 'md:from-[50%]' : 'md:from-[90%]',
            ]"
        >
            <!-- 手機版 List 右上角的鈴蘭；Overview 的在 OverviewMobile 裡 -->
            <img
                v-if="isMobileList"
                :src="withBase(app.baseURL, '/assets/milestone/lily-stem.webp')"
                alt=""
                width="98"
                height="157"
                class="pointer-events-none absolute right-0 top-[3px] -z-10 h-[157px] w-[98px] max-w-none opacity-[.16]"
            >
            <!-- 桌機版 Overview 左上角的鈴蘭（Figma 25:1127，寬 1163 時 235×384）；放在 chrome 裡才不會被它的白色漸層蓋住 -->
            <img
                v-if="activeView === 'overview'"
                :src="withBase(app.baseURL, '/assets/milestone/lily-stem.webp')"
                alt=""
                width="235"
                height="384"
                class="pointer-events-none absolute left-0 top-[-.5vw] -z-10 hidden aspect-[235/384] h-auto w-[20.2vw] max-w-none opacity-[.16] md:block"
            >
            <!-- marks of years -->
            <div class="flex flex-col gap-5">
                <CommonMarksOfYears
                :prefix="marks.prefix"
                :years="marks.count"
                :suffix="marks.suffix"
                />

                <nav
                  class="pointer-events-auto hidden items-center gap-8 text-lg font-light md:flex"
                  aria-label="時間軸檢視"
                >
                <button
                    v-for="label in views"
                    :key="label"
                    type="button"
                    class="inline-flex items-center gap-2.5 transition-opacity hover:opacity-60 touch:opacity-60"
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
                  :active-year="activeYear"
                  :available-years="availableYears"
                  @select="selectYear"
                />
            </div>
        </div>
        <!-- 往上疊進 sticky chrome 佔位，高度由 ResizeObserver 量測 -->
        <div v-if="activeView === 'overview'" :style="timelinePullStyle">
           <!-- 手機版 overview -->
            <CommonViewMilestoneOverviewMobile
              v-if="isMobile"
              ref="overview"
              :items="items"
              :skip-to="skipTo"
              :offset-top="chromeHeight"
              @focus="onFocus"
              @list="selectMobileView('list')"
            />
            <!-- 桌機版 overview -->
            <CommonViewMilestoneOverview
              v-else
              ref="overview"
              :items="items"
              :skip-to="skipTo"
              @focus="onFocus"
            />
        </div>
        <CommonViewMilestoneListMobile
        v-else-if="isMobile"
        ref="list"
        :items="mobileItems"
        :skip-to="skipTo"
        :scroll-offset="chromeTop + chromeHeight"
        @year="listYear = $event"
        @overview="selectMobileView('overview')"
        @skip="skipToOverview"
        />
        <CommonViewMilestoneList
        v-else
        ref="list"
        :items="items"
        :skip-to="skipTo"
        :scroll-offset="chromeHeight"
        />
    </div>
</template>
