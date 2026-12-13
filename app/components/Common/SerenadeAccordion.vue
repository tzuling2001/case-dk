<script setup>
/**
 * 首頁 DxS《소야곡》：左側分類手風琴，桌面滑過集數時右側顯示縮圖
 * 目前首頁改用 tz 版的 <CommonSerenadeSection>，本元件保留未引用；要換回時注意 id="serenade" 與 index.vue 的 section 重複
 * 分類設定在 home.json，集數來自 data.js 的 serenade；分組換算由 utils/serenade.js 的純函式處理
 * 設計稿：Figma「001」25:560（預設）、25:597（展開）
 */
import homeData from '../../assets/data/home.json'
import { serenade as serenadeRows } from '~/data'

const { serenade, hero } = homeData
const { app } = useRuntimeConfig()
const asset = (path) => withBase(app.baseURL, path)

const categories = serenadeCategories(serenade.categories, serenadeRows)

// 一次只展開一個分類；-1 為全部收合
const openIndex = ref(-1)
// 展開分類中目前顯示縮圖的集數
const activeIndex = ref(0)

const toggle = (index) => {
  openIndex.value = openIndex.value === index ? -1 : index
  activeIndex.value = 0
}

const activate = (index) => {
  activeIndex.value = index
}

const panelId = (index) => `serenade-panel-${index}`
</script>

<template>
  <!--
    Figma（1163×756）：左右內距 57（4.9%，與 Hero、Header 對齊）；標題 top 145；
    清單寬 533、與縮圖間距 42、縮圖 477×265，每個分類列高 68、集數列高 45
  -->
  <section
    id="serenade"
    aria-labelledby="serenade-title"
    class="relative isolate flex min-h-svh flex-col overflow-clip px-6 pb-[52px] pt-28 font-helvetica font-light text-white md:px-[4.9%] md:pb-[6.5svh] md:pt-[145px]"
  >
    <!-- 背景固定一個視窗高（sticky）：展開分類讓 section 變高時，背景不會跟著放大位移
         section 用 overflow-clip 而非 overflow-hidden，hidden 會讓 section 變成捲動容器、sticky 失效 -->
    <div class="absolute inset-0 -z-10" aria-hidden="true">
      <div class="sticky top-0 h-svh">
        <img
          :src="asset(serenade.background)"
          alt=""
          width="3136"
          height="1704"
          loading="lazy"
          decoding="async"
          class="absolute inset-0 size-full object-cover"
        >
        <div class="absolute inset-0 bg-black/[.48]" />
      </div>
    </div>

    <h2 id="serenade-title" class="break-keep text-[clamp(24px,3.1vw,36px)] leading-[1.15]">
      {{ serenade.title }}
    </h2>

    <ul class="mt-[clamp(32px,4.8vw,56px)] md:w-[50.81%]">
      <li v-for="(category, index) in categories" :key="category.title">
        <!-- 列高固定整數（設計稿 68），1px 底線才不會落在小數像素上而粗細不一 -->
        <div class="relative flex h-14 items-center pb-2 md:h-[68px] md:pb-[11px]">
          <h3 class="text-[clamp(24px,3.1vw,36px)] leading-[1.15]">
            <button
              type="button"
              class="text-left transition-opacity after:absolute after:inset-0 enabled:hover:opacity-70 disabled:cursor-default"
              :disabled="!category.episodes.length"
              :aria-expanded="openIndex === index"
              :aria-controls="panelId(index)"
              @click="toggle(index)"
            >
              {{ category.title }}
            </button>
          </h3>

          <!-- 第一集併在標題列 -->
          <a
            v-if="openIndex === index"
            :href="category.episodes[0].url"
            target="_blank"
            rel="noopener noreferrer"
            class="relative z-10 ml-[clamp(12px,1.8vw,21px)] text-[clamp(18px,2.06vw,24px)] leading-[1.15] transition-opacity hover:opacity-70"
            :aria-label="category.episodes[0].title"
            @mouseenter="activate(0)"
            @focus="activate(0)"
          >
            #{{ category.episodes[0].number }}
          </a>

          <img
            :src="asset('/assets/serenade/arrow.svg')"
            alt=""
            width="20"
            height="10"
            class="ml-auto shrink-0 translate-y-1.5 transition-transform duration-300 motion-reduce:transition-none"
            :class="[
              openIndex === index ? 'rotate-180' : '',
              category.episodes.length ? '' : 'opacity-30',
            ]"
          >

          <img
            :src="asset('/assets/serenade/divider.svg')"
            alt=""
            width="534"
            height="1"
            class="absolute inset-x-0 bottom-0 block h-px w-full"
          >
        </div>

        <div
          v-if="category.episodes.length"
          :id="panelId(index)"
          class="relative grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none"
          :class="openIndex === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
          :inert="openIndex !== index"
        >
          <div class="min-h-0 overflow-hidden">
            <ul class="flex flex-col gap-[22px] pb-8 pt-4">
              <li v-for="(episode, episodeIndex) in category.episodes.slice(1)" :key="episode.url">
                <a
                  :href="episode.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex text-[clamp(16px,1.72vw,20px)] leading-[1.15] transition-opacity hover:opacity-70"
                  :aria-label="episode.title"
                  @mouseenter="activate(episodeIndex + 1)"
                  @focus="activate(episodeIndex + 1)"
                >
                  <span class="min-w-[clamp(140px,14.96vw,174px)] shrink-0 pr-3">{{ category.title }}</span>
                  <span>#{{ episode.number }}</span>
                </a>
              </li>
            </ul>
          </div>

          <!-- 縮圖放在右欄（清單寬 533 → 左移 575／533、寬 477／533），上緣對齊標題列底線；手機不顯示 -->
          <div
            v-if="openIndex === index"
            class="pointer-events-none absolute left-[107.88%] top-0 hidden aspect-[477/265] w-[89.49%] md:block"
            aria-hidden="true"
          >
            <img
              v-for="(episode, episodeIndex) in category.episodes"
              :key="episode.thumb"
              :src="episode.thumb"
              alt=""
              width="1280"
              height="720"
              loading="lazy"
              decoding="async"
              class="absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none"
              :class="episodeIndex === activeIndex ? 'opacity-100' : 'opacity-0'"
            >
          </div>
        </div>
      </li>
    </ul>

    <div class="mt-auto flex items-center justify-between pt-16 text-xs md:text-sm">
      <p>{{ hero.archive }}</p>
      <p>{{ hero.birthday }}</p>
    </div>
  </section>
</template>
