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
  <header class="pointer-events-none fixed inset-x-0 h-[72px] top-0 z-50 mix-blend-difference text-white">
    <div
      class="pointer-events-auto flex items-end flex-1 min-h-full justify-between font-dosis px-10 pb-4 lg:px-16"
    >
    <NuxtLink
      to="/"
      class=""
    >
      {{ title }}
    </NuxtLink>

      <nav
        aria-label="主選單"
        class="hidden md:block"
      >
        <ul class="flex items-center gap-x-[42px]">
          <li v-for="item in navItems" :key="`${item.title}-${item.value}`">
            <NuxtLink
              :to="hrefOf(item)"
              class="inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-70"
              :aria-current="isActive(item) ? 'page' : undefined"
            >
              <span class="size-1.5 shrink-0 bg-current" aria-hidden="true" />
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
        class="shrink-0 pt-[9px] text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-70"
      >
        {{ social.title }}
      </a>
    </div>
  </header>
</template>
