<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 里程碑',
  description: '里程碑資料管理',
  noIndex: true,
})

const TABS = [
  { to: '/cms/milestones/content', label: '文案內容' },
  { to: '/cms/milestones', label: '列表資料' },
]

const supabase = useSupabase()
const q = ref('')
const pending = ref(false)
const message = ref('')
const rows = ref([])

async function load() {
  pending.value = true
  message.value = ''
  const { data, error } = await supabase
    .from('milestones')
    .select('id, date, category, title, description, cover_img, sort_order, updated_at')
    .order('date', { ascending: false })
    .order('sort_order', { ascending: true })

  pending.value = false
  if (error) {
    message.value = error.message
    rows.value = []
    return
  }
  rows.value = data || []
}

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase()
  if (!needle) return rows.value
  return rows.value.filter((row) => {
    return [row.date, row.category, row.title, row.description]
      .filter(Boolean)
      .some(value => String(value).toLowerCase().includes(needle))
  })
})

async function remove(row) {
  if (!confirm(`確定刪除「${row.title}」？`)) return
  const { error } = await supabase.from('milestones').delete().eq('id', row.id)
  if (error) {
    message.value = error.message
    return
  }
  rows.value = rows.value.filter(item => item.id !== row.id)
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-serif text-3xl tracking-tight">
        里程碑
      </h1>
      <p class="mt-1 text-sm text-[#525252]">
        時間軸的文案設定與里程碑資料列表
      </p>
    </div>

    <CmsSubTabs :tabs="TABS" />

    <div class="flex flex-wrap items-end justify-between gap-4">
      <p class="text-sm text-[#525252]">
        共 {{ rows.length }} 筆 · 顯示 {{ filtered.length }} 筆
      </p>
      <NuxtLink
        to="/cms/milestones/new"
        class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white"
      >
        新增里程碑
      </NuxtLink>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <input
        v-model="q"
        type="search"
        placeholder="搜尋日期／分類／標題"
        class="min-w-[16rem] flex-1 border border-[#d4d4d4] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
      >
      <button
        type="button"
        class="border border-[#d4d4d4] bg-white px-3 py-2 text-sm transition-colors hover:border-[#171717]"
        :disabled="pending"
        @click="load"
      >
        重新整理
      </button>
    </div>

    <p v-if="message" class="text-sm text-red-600">{{ message }}</p>
    <p v-else-if="pending" class="text-sm text-[#525252]">載入中…</p>

    <div class="overflow-x-auto border border-[#d4d4d4] bg-white">
      <table class="min-w-full text-left text-sm">
        <thead class="border-b border-[#d4d4d4] bg-[#f5f5f5] text-[#525252]">
          <tr>
            <th class="px-3 py-3 font-medium">預覽</th>
            <th class="px-3 py-3 font-medium">日期</th>
            <th class="px-3 py-3 font-medium">分類</th>
            <th class="px-3 py-3 font-medium">標題</th>
            <th class="px-3 py-3 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in filtered"
            :key="row.id"
            class="border-b border-[#e5e5e5] last:border-0"
          >
            <td class="px-3 py-2">
              <img
                v-if="row.cover_img"
                :src="row.cover_img"
                alt=""
                class="h-12 w-20 object-cover bg-neutral-200"
                loading="lazy"
                referrerpolicy="no-referrer"
              >
              <span v-else class="text-xs text-[#a3a3a3]">無圖</span>
            </td>
            <td class="whitespace-nowrap px-3 py-2 tabular-nums">{{ row.date }}</td>
            <td class="px-3 py-2 text-[#525252]">{{ row.category || '—' }}</td>
            <td class="max-w-md px-3 py-2">
              <div class="font-medium">{{ row.title }}</div>
              <div v-if="row.description" class="mt-0.5 line-clamp-1 text-xs text-[#a3a3a3]">
                {{ row.description }}
              </div>
            </td>
            <td class="whitespace-nowrap px-3 py-2">
              <div class="flex items-center gap-2">
                <NuxtLink
                  :to="`/cms/milestones/${row.id}`"
                  class="text-[#171717] underline-offset-2 hover:underline"
                >
                  編輯
                </NuxtLink>
                <button
                  type="button"
                  class="text-red-600/80 underline-offset-2 hover:underline"
                  @click="remove(row)"
                >
                  刪除
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!pending && !filtered.length">
            <td colspan="5" class="px-3 py-10 text-center text-[#a3a3a3]">
              沒有符合的資料
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
