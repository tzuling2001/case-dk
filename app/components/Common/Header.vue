<script setup>
import globalData from '../../assets/data/global.json'

const { title, social, global_options: navItems } = globalData
</script>

<template>
  <header class="pointer-events-none fixed inset-x-0 top-0 z-50 mix-blend-difference">
    <div
      class="pointer-events-auto flex items-center justify-between gap-6 px-6 py-5 text-white md:px-10"
      style="font-family: Dosis, 'Noto Sans TC', sans-serif"
    >
      <a
        href="#home"
        class="shrink-0 text-[15px] font-medium tracking-[0.02em] transition-opacity hover:opacity-70"
      >
        {{ title }}
      </a>

      <nav aria-label="主選單" class="hidden min-w-0 flex-1 justify-center md:flex">
        <ul class="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
          <li v-for="item in navItems" :key="`${item.title}-${item.value}`">
            <a
              :href="`#${item.value}`"
              class="inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-70"
            >
              <span class="size-1.5 shrink-0 bg-current" aria-hidden="true" />
              <span>{{ item.title }}</span>
            </a>
          </li>
        </ul>
      </nav>

      <a
        :href="social.instagram"
        target="_blank"
        rel="noopener noreferrer"
        class="shrink-0 text-[13px] font-medium tracking-[0.04em] transition-opacity hover:opacity-70"
      >
        {{ social.title }}
      </a>
    </div>
  </header>
</template>
