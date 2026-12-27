<script setup>
const { settings } = useSiteSettings()

const header = computed(() => settings.value.header || {})
const title = computed(() => header.value.title || '')
const social = computed(() => header.value.social || {})
const navItems = computed(() => header.value.nav || [])

const route = useRoute()

function hrefOf(item) {
  if (item.type === 'link') return isSafeHref(item.value) ? item.value : '#'
  return `/#${item.value}`
}

const safeInstagram = computed(() => isSafeHref(social.value.instagram) ? social.value.instagram : '')

function isActive(item) {
  if (item.type === 'link') {
    return route.path === item.value || route.path === `${item.value}/`
  }
  return route.path === '/' && route.hash === `#${item.value}`
}
</script>

<template>
  <!--
    Figma（1163 寬）：站名與 IG 在 top 38、左右 57（4.9vw，與 Hero 對齊）；主選單從 x 231 起排、比站名低 17px
    白字＋difference：暗底顯示白色、白底自動轉黑
    高度固定 72px：小夜曲的 sticky 標題以此為基準（top-[72px]）
    主選單 lg 以上才顯示（5 項在平板寬度會折成兩行）；手機／平板的選單等設計稿，目前只顯示站名與 IG
  -->
  <header class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[72px] mix-blend-difference">
    <div
      class="pointer-events-auto flex items-start justify-between gap-6 px-6 pt-6 font-helvetica text-sm font-light leading-[17px] text-white md:px-[4.9vw] lg:grid lg:grid-cols-[14.96vw_1fr_auto] lg:gap-x-0 lg:pt-[38px]"
    >
      <NuxtLink to="/" class="shrink-0 transition-opacity hover:opacity-70">
        {{ title }}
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
        class="shrink-0 transition-opacity hover:opacity-70"
      >
        {{ social.title }}
      </a>
    </div>
  </header>
</template>
