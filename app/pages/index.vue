<script setup>
/**
 * 首頁：Hero（含退伍倒數）→ 時間軸 → 百葉窗 → serenade。
 * 百葉窗蓋在時間軸上，關閉後接到同底圖的 serenade。
 * 時間軸 scrub 在 TimeLineSection；百葉窗用自己的捲動區間。
 */
import blindImage from '../assets/image/shrenade-bg.webp'

usePageSeo()

const BLIND_STRIPES = 10

const { $ScrollTrigger: ScrollTrigger } = useNuxtApp()

const blind = ref(null)
const blindMain = ref(null)
let blindTrigger = null

function onTimelineReady() {
  blindTrigger?.kill()

  blindTrigger = ScrollTrigger.create({
    trigger: blindMain.value,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: self => blind.value?.applyProgress(self.progress),
  })

  ScrollTrigger.refresh()
}

onBeforeUnmount(() => {
  blindTrigger?.kill()
})
</script>

<template>
  <div>
    <!-- Hero 自帶捲動區間，放在百葉窗容器外，不影響後面的 sticky -->
    <CommonHeroSection />

    <div class="relative w-full">
      <!-- 先掛 sticky 百葉窗，再讓時間軸 -mt 疊上來，兩者同步釘住 -->
      <div class="pointer-events-none sticky top-0 z-40 h-screen w-full">
        <CommonSectionBlind
          ref="blind"
          :image="blindImage"
          :stripes="BLIND_STRIPES"
        />
      </div>

      <div class="relative z-20 -mt-[100vh]">
        <CommonTimeLineSection @ready="onTimelineReady" />
      </div>

      <!-- 時間軸跑完後，獨立一段捲動給百葉窗關閉 -->
      <div
        ref="blindMain"
        class="relative z-20 h-screen w-full"
        aria-hidden="true"
      />

      <section
        id="serenade"
        class="relative z-10 w-full bg-cover bg-center bg-no-repeat"
        :style="{ backgroundImage: `url(${blindImage})` }"
      >
        <div class="absolute inset-0 bg-black/60" aria-hidden="true" />
        <div class="relative">
          <CommonSerenadeSection />
        </div>
      </section>
    </div>
  </div>
</template>
