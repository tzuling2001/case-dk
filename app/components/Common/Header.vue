<script setup>
const { settings } = useSiteSettings()

const header = computed(() => settings.value.header || {})
const title = computed(() => header.value.title || '')
const social = computed(() => header.value.social || {})
const navItems = computed(() => header.value.nav || [])

const route = useRoute()

function hrefOf(item) {
  if (item.type === 'link') return item.value
  return `/#${item.value}`
}

function isActive(item) {
  if (item.type === 'link') {
    return route.path === item.value || route.path === `${item.value}/`
  }
  return route.path === '/' && route.hash === `#${item.value}`
}
</script>

<template>
  <header class="pointer-events-none fixed inset-x-0 h-[72px] top-0 z-50 text-white mix-blend-difference">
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
        v-if="social.instagram"
        :href="social.instagram"
        target="_blank"
        rel="noopener noreferrer"
        class="shrink-0 transition-opacity hover:opacity-70"
      >
        {{ social.title }}
      </a>
    </div>
  </header>
</template>
