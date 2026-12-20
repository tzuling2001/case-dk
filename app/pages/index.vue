<script setup>
import serenadeBg from '~/assets/image/shrenade-bg.webp'

usePageSeo()
</script>

<template>
  <div>
    <!-- Hero 自帶捲動區間，放在百葉窗容器外，不影響後面的 sticky -->
    <CommonHeroSection />

    <div class="relative w-full">
      <!-- 下層：時間軸 sticky 在這裡 -->
      <div id="milestone" class="relative z-0">
        <CommonMilestone class="relative z-0" />
      </div>

      <!-- 與 timeline-main 尾端重疊：sticky 錨在視窗中線，高度 50vh 讓底邊一路貼齊視窗底 -->
      <div id="serenade" class="relative z-40 w-full">
        <div class="pointer-events-none sticky top-1/2 z-[1] h-[50vh] w-full">
          <div class="absolute bottom-0 left-0 h-screen w-full">
            <CommonSectionBlind
              color="#3b82f6"
              :image="serenadeBg"
              startTrigger="#milestone"
              startPosition="bottom bottom"
              endTrigger="#serenade"
              endPosition="top top"
            />
          </div>
        </div>
        <div class="relative z-10">
          <CommonSerenadeSection />
        </div>
      </div>
    </div>
  </div>
</template>
