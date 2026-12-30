<script setup>
const NAV = [
  { to: '/cms/shared', label: '共用設定' },
  { to: '/cms/videos', label: '首頁影片' },
  { to: '/cms/milestones', label: '里程碑' },
  { to: '/cms/serenade', label: '小夜曲' },
  { to: '/cms/covers', label: '翻唱' },
  { to: '/cms/dk-time', label: 'DK TIME' },
  { to: '/cms/inside-seventeen', label: 'INSIDE SEVENTEEN' },
  { to: '/cms/live-recaps', label: '直播回顧' },
  { to: '/cms/photos', label: '照片' },
  { to: '/cms/audit-log', label: '操作紀錄' },
]

const route = useRoute()
const supabase = useSupabase()

function isActive(to) {
  return route.path.startsWith(to)
}

async function logout() {
  await supabase.auth.signOut()
  await navigateTo('/cms/login')
}
</script>

<template>
  <div class="min-h-screen bg-[#fafafa] font-noto text-[#171717]">
    <div class="flex">
      <aside class="hidden w-56 flex-shrink-0 border-r border-[#d4d4d4] bg-white/80 backdrop-blur sm:block">
        <div class="sticky top-0 flex h-screen flex-col justify-between px-4 py-6">
          <div>
            <NuxtLink to="/cms" class="block text-sm font-medium tracking-[0.04em] transition-opacity hover:opacity-70">
              CMS · 時間軸
            </NuxtLink>

            <nav class="mt-6 flex flex-col gap-1 text-sm">
              <NuxtLink
                v-for="item in NAV"
                :key="item.to"
                :to="item.to"
                class="px-3 py-2 transition-colors"
                :class="isActive(item.to) ? 'bg-[#171717] text-white' : 'text-[#525252] hover:bg-[#f5f5f5]'"
              >
                {{ item.label }}
              </NuxtLink>
            </nav>
          </div>

          <div class="flex flex-col gap-2 text-sm">
            <NuxtLink
              to="/"
              class="border border-[#171717] px-3 py-2 text-center transition-colors hover:bg-[#171717] hover:text-white"
            >
              回前台
            </NuxtLink>
            <button
              type="button"
              class="px-3 py-2 text-center text-[#525252] transition-opacity hover:opacity-70"
              @click="logout"
            >
              登出
            </button>
          </div>
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="border-b border-[#d4d4d4] bg-white/80 backdrop-blur sm:hidden">
          <div class="flex items-center justify-between gap-4 px-4 py-4">
            <NuxtLink to="/cms" class="text-sm font-medium tracking-[0.04em]">
              CMS · 時間軸
            </NuxtLink>
            <div class="flex items-center gap-3 text-sm text-[#525252]">
              <NuxtLink to="/">回前台</NuxtLink>
              <button type="button" @click="logout">登出</button>
            </div>
          </div>
          <nav class="flex items-center gap-4 overflow-x-auto px-4 pb-3 text-xs text-[#525252]">
            <NuxtLink
              v-for="item in NAV"
              :key="item.to"
              :to="item.to"
              class="whitespace-nowrap transition-opacity hover:opacity-70"
              :class="isActive(item.to) ? 'font-medium text-[#171717]' : ''"
            >
              {{ item.label }}
            </NuxtLink>
          </nav>
        </header>

        <main class="flex-1 px-4 py-8 sm:px-8">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>
