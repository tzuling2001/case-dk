<script setup>
import homeData from '../../assets/data/home.json'

const { settings } = useSiteSettings()

const header = computed(() => settings.value.header || {})
const title = computed(() => header.value.title || '')
const social = computed(() => header.value.social || {})
const navItems = computed(() => header.value.nav || [])
// 手機選單只列有連結的項目
const linkItems = computed(() => navItems.value.filter((item) => item.type === 'link'))
const archiveWords = homeData.hero.archive.split(' ')
const menuOpen = ref(false)

const route = useRoute()

function hrefOf(item) {
  if (item.type === 'link') return isSafeHref(item.value) ? item.value : '#'
  return `/#${item.value}`
}

const safeInstagram = computed(() => isSafeHref(social.value.instagram) ? social.value.instagram : '')

function isActive(item) {
  if (item.type === 'link') {
    return isPathWithin(route.path, item.value)
  }
  return route.path === '/' && route.hash === `#${item.value}`
}
</script>

<template>
  <!--
    Figma（1163 寬）：站名與 IG 在 top 38、左右 57（4.9vw，與 Hero 對齊）；主選單從 x 231 起排、比站名低 17px
    白字＋difference：暗底顯示白色、白底自動轉黑
    高度固定 72px（h-header）：其他區塊要避開 Header 時用同一個值
    主選單 lg 以上才顯示（5 項在平板寬度會折成兩行），以下（手機、平板）用漢堡鈕開啟 MobileMenu
    手機（768px 以下）依 Figma 208:385：左側兩行 Dokyeom／Archive；不顯示 IG（移到 Hero 內）
  -->
  <header class="pointer-events-none fixed inset-x-0 top-0 z-50 h-header mix-blend-difference">
    <div
      class="pointer-events-auto flex items-start justify-between gap-6 px-4 pt-[15px] font-helvetica text-sm font-light leading-[17px] text-white md:px-[4.9vw] md:pt-6 lg:grid lg:grid-cols-[14.96vw_1fr_auto] lg:gap-x-0 lg:pt-[38px]"
    >
      <NuxtLink to="/" class="shrink-0 transition-opacity hover:opacity-70">
        <span class="hidden md:inline">{{ title }}</span>
        <span class="block text-base leading-[19px] md:hidden">
          <span v-for="word in archiveWords" :key="word" class="block">{{ word }}</span>
        </span>
      </NuxtLink>

      <nav aria-label="主選單" class="hidden min-w-0 pt-[17px] lg:block">
        <ul class="flex flex-wrap items-center gap-x-6 gap-y-2">
          <li v-for="item in navItems" :key="`${item.title}-${item.value}`">
            <NuxtLink
              :to="hrefOf(item)"
              class="inline-flex items-center gap-3.5 transition-opacity hover:opacity-70"
              :aria-current="isActive(item) ? 'page' : undefined"
            >
              <span class="size-1 shrink-0 bg-current" aria-hidden="true" />
              <span>{{ item.title }}</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <a
        v-if="safeInstagram"
        :href="safeInstagram"
        target="_blank"
        rel="noopener noreferrer"
        class="ml-auto hidden shrink-0 transition-opacity hover:opacity-70 md:block"
      >
        {{ social.title }}
      </a>

      <!-- 點擊範圍 44px，線條位置依設計稿 -->
      <button
        type="button"
        aria-label="開啟選單"
        aria-haspopup="dialog"
        :aria-expanded="menuOpen"
        class="-mb-6 -mt-1.5 flex size-11 md:-mr-[11px] md:-mt-[13.5px] shrink-0 flex-col items-center justify-center gap-[4.5px] lg:hidden"
        @click="menuOpen = true"
      >
        <span v-for="line in 3" :key="line" class="h-0.5 w-[22.5px] bg-current" aria-hidden="true" />
      </button>
    </div>
  </header>

  <CommonMobileMenu v-model:open="menuOpen" :items="linkItems" />
</template>
