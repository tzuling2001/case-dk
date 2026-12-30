<script setup>
/**
 * 首頁：Hero（含退伍倒數）→ 百葉窗（手機為淡入）→ 里程碑時間軸 → 百葉窗 → serenade。
 * Hero 自帶捲動區間；第一段百葉窗嵌在 milestone 裡，從 Hero 底端到時間軸頂端之間以白色關上，關滿後就是時間軸的背景。
 * 第二段百葉窗嵌在 serenade 裡，從時間軸底端到 serenade 頂端之間關上，關滿後就是 serenade 的背景。
 * serenade 背景是影片：百葉窗用影片第一格（封面）關上，關滿的那一刻在同一層換成影片播放。
 */
usePageSeo()

// 影片網址來自後台 /cms/videos；百葉窗用同一支影片的封面
const videos = useHomeVideos()
const serenadeVideo = computed(() => videos.value.serenade)
const { app } = useRuntimeConfig()
const blindImage = computed(() => withBase(app.baseURL, serenadeVideo.value.poster))

// 手機的里程碑不用百葉窗，進入畫面時淡入；區塊比螢幕高很多，用進入的距離判斷而不是比例
const milestoneRef = ref(null)
const milestoneEntered = useInView(milestoneRef, { once: true, rootMargin: '0px 0px -20% 0px' })

const serenadeRef = ref(null)
const { progress: serenadeProgress, inView: serenadeInView } = useScrollProgress(serenadeRef)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

// serenade 頂端碰到視窗頂端＝百葉窗關滿（endPosition: top top），之後才顯示並播放影片
const blindClosed = computed(() => serenadeInView.value && serenadeProgress.value > 0)
const serenadePlaying = computed(() => blindClosed.value && !reducedMotion.value)

// inView 在量到位置前預設為 true，所以要等掛載後才依它預載，否則 SSR 輸出的 HTML 一開始就是 preload="auto"
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const serenadePreload = computed(() => (mounted.value && serenadeInView.value ? 'auto' : 'none'))
</script>

<template>
  <div>
    <!-- 兩種版型都輸出、用 CSS 切換：靜態 HTML 不知道裝置寬度，用 JS 切換會先閃過另一版 -->
    <div id="home">
      <CommonHeroMobile class="md:hidden" />
      <CommonHeroSection class="hidden md:block" />
    </div>

    <div class="relative w-full">
      <!-- 與 Hero 尾端重疊：sticky 錨在視窗中線，高度 50vh 讓底邊一路貼齊視窗底 -->
      <!-- top 用 50vh 不用 50%：50% 會隨手機網址列收合改變，與 50vh 的高度對不上，背景會跳 -->
      <!-- 百葉窗關滿後就是里程碑的白底；手機不用百葉窗，底色與 Hero 同為淺灰，只有內容淡入 -->
      <div id="milestone" ref="milestoneRef" class="relative z-0 w-full bg-bgc-mist md:bg-transparent">
        <div class="pointer-events-none sticky top-[50vh] hidden -translate-y-1/2 z-[1] h-[50vh] w-full md:block">
          <div class="absolute bottom-0 left-0 h-screen w-full">
            <CommonSectionBlind
              color="#fff"
              startTrigger="#home"
              startPosition="bottom bottom"
              endTrigger="#milestone"
              endPosition="top top"
            />
          </div>
        </div>
        <div
          class="relative z-10 transition-opacity duration-1000 ease-out motion-reduce:transition-none md:mt-[-50vh] md:opacity-100"
          :class="milestoneEntered ? 'opacity-100' : 'opacity-0 motion-reduce:opacity-100'"
        >
          <CommonMilestone class="relative z-0" />
        </div>
      </div>

      <!-- 與 timeline-main 尾端重疊：sticky 錨在視窗中線，高度 50vh 讓底邊一路貼齊視窗底 -->
      <div id="serenade" ref="serenadeRef" class="relative z-40 w-full">
        <div class="pointer-events-none sticky top-[50vh] z-[1] h-[50vh] w-full">
          <div class="absolute bottom-0 left-0 h-screen w-full">
            <CommonSectionBlind
              :image="blindImage"
              startTrigger="#milestone"
              startPosition="bottom bottom"
              endTrigger="#serenade"
              endPosition="top top"
            />
            <!-- 百葉窗關滿前透明；影片未播放時停在第一格，與封面相同，切換時看不出接縫 -->
            <div
              class="absolute inset-0 z-20"
              :class="blindClosed ? 'opacity-100' : 'opacity-0'"
              aria-hidden="true"
            >
              <CommonBackgroundVideo
                v-bind="serenadeVideo"
                :playing="serenadePlaying"
                reset-on-pause
                :preload="serenadePreload"
              />
            </div>
            <!-- 手機文字疊在影片上，壓暗 36%（設計稿 206:23）；關滿後才淡入，百葉窗與影片的銜接不受影響 -->
            <div
              class="absolute inset-0 z-30 bg-black/[.36] transition-opacity duration-500 md:hidden"
              :class="blindClosed ? 'opacity-100' : 'opacity-0'"
              aria-hidden="true"
            />
          </div>
        </div>
        <div class="relative z-10">
          <CommonSerenadeSection />
        </div>
      </div>
    </div>

    <CommonSiteCredits class="md:hidden" />
  </div>
</template>
