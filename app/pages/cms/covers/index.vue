<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 翻唱',
  description: '翻唱影片資料管理',
  noIndex: true,
})

const supabase = useSupabase()
const pending = ref(false)
const message = ref('')
const rows = ref([])

async function load() {
  pending.value = true
  message.value = ''
  const { data, error } = await supabase
    .from('covers')
    .select('id, date, title, original, video_id')
    .order('date', { ascending: false })

  pending.value = false
  if (error) {
    message.value = error.message
    rows.value = []
    return
  }
  rows.value = data || []
}

async function remove(row) {
  if (!confirm(`確定刪除「${row.title}」？`)) return
  const { error } = await supabase.from('covers').delete().eq('id', row.id)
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
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="font-serif text-3xl tracking-tight">
          翻唱
        </h1>
        <p class="mt-1 text-sm text-[#525252]">共 {{ rows.length }} 筆</p>
      </div>
      <NuxtLink
        to="/cms/covers/new"
        class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white"
      >
        新增翻唱
      </NuxtLink>
    </div>

    <div class="flex flex-wrap items-center gap-3">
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
            <th class="px-3 py-3 font-medium">日期</th>
            <th class="px-3 py-3 font-medium">標題</th>
            <th class="px-3 py-3 font-medium">原唱</th>
            <th class="px-3 py-3 font-medium">Video ID</th>
            <th class="px-3 py-3 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="row.id"
            class="border-b border-[#e5e5e5] last:border-0"
          >
            <td class="whitespace-nowrap px-3 py-2 tabular-nums">{{ row.date }}</td>
            <td class="max-w-md px-3 py-2 font-medium">{{ row.title }}</td>
            <td class="px-3 py-2 text-[#525252]">{{ row.original || '—' }}</td>
            <td class="whitespace-nowrap px-3 py-2 text-xs text-[#a3a3a3]">{{ row.video_id || '—' }}</td>
            <td class="whitespace-nowrap px-3 py-2">
              <div class="flex items-center gap-2">
                <NuxtLink
                  :to="`/cms/covers/${row.id}`"
                  class="text-[#171717] underline-offset-2 hover:underline"
                >
                  編輯
                </NuxtLink>
                <button
                  type="button"
                  class="border border-red-300 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-50"
                  :disabled="pending"
                  @click="remove(row)"
                >
                  刪除
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!pending && !rows.length">
            <td colspan="5" class="px-3 py-6 text-center text-[#a3a3a3]">尚無資料</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
