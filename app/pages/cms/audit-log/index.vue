<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 操作紀錄',
  description: '後台資料異動稽核紀錄',
  noIndex: true,
})

const TABLE_LABELS = {
  milestones: '里程碑',
  covers: '翻唱',
  site_settings: '共用設定',
  serenade_episodes: '小夜曲集數',
  serenade_categories: '小夜曲分類',
  live_recaps: '直播回顧',
  dk_time: 'DK TIME',
  photos: '照片牆',
  slogans: '手幅',
}

const ACTION_LABELS = {
  INSERT: '新增',
  UPDATE: '修改',
  DELETE: '刪除',
}

const tableFilter = ref('')

const {
  rows, page, totalCount, totalPages, pending, message, pageSize, load, goToPage,
} = useCmsPage({
  table: 'cms_audit_log_view',
  select: 'id, table_name, row_id, action, actor_email, changed_at, old_data, new_data',
  order: [{ column: 'changed_at', ascending: false }],
  pageSize: 30,
})

const detailRow = ref(null)

function rowTitle(row) {
  const data = row.new_data || row.old_data
  return data?.title || data?.name || data?.key || row.row_id || ''
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-serif text-3xl tracking-tight">
        操作紀錄
      </h1>
      <p class="mt-1 text-sm text-[#525252]">
        後台資料表的新增／修改／刪除紀錄，依資料庫觸發器自動寫入，無法由前端竄改。
      </p>
    </div>

    <p class="text-sm text-[#525252]">共 {{ totalCount }} 筆</p>

    <p v-if="message" class="text-sm text-red-600">{{ message }}</p>
    <p v-else-if="pending" class="text-sm text-[#525252]">載入中…</p>

    <div class="overflow-x-auto border border-[#d4d4d4] bg-white">
      <table class="min-w-full text-left text-sm">
        <thead class="border-b border-[#d4d4d4] bg-[#f5f5f5] text-[#525252]">
          <tr>
            <th class="px-3 py-3 font-medium">時間</th>
            <th class="px-3 py-3 font-medium">資料表</th>
            <th class="px-3 py-3 font-medium">動作</th>
            <th class="px-3 py-3 font-medium">內容</th>
            <th class="px-3 py-3 font-medium">操作者</th>
            <th class="px-3 py-3 font-medium" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="row.id"
            class="border-b border-[#e5e5e5] last:border-0 hover:bg-[#f5f5f5]"
          >
            <td class="whitespace-nowrap px-3 py-2 tabular-nums text-[#525252]">
              {{ new Date(row.changed_at).toLocaleString('zh-TW') }}
            </td>
            <td class="whitespace-nowrap px-3 py-2">{{ TABLE_LABELS[row.table_name] || row.table_name }}</td>
            <td class="whitespace-nowrap px-3 py-2">
              <span
                class="inline-block px-2 py-0.5 text-xs"
                :class="{
                  'bg-emerald-50 text-emerald-700': row.action === 'INSERT',
                  'bg-amber-50 text-amber-700': row.action === 'UPDATE',
                  'bg-red-50 text-red-700': row.action === 'DELETE',
                }"
              >
                {{ ACTION_LABELS[row.action] || row.action }}
              </span>
            </td>
            <td class="max-w-xs truncate px-3 py-2 text-[#525252]">{{ rowTitle(row) }}</td>
            <td class="whitespace-nowrap px-3 py-2 text-[#525252]">{{ row.actor_email || '（系統／未知）' }}</td>
            <td class="whitespace-nowrap px-3 py-2">
              <button
                type="button"
                class="text-[#171717] underline-offset-2 hover:underline"
                @click="detailRow = row"
              >
                詳細
              </button>
            </td>
          </tr>
          <tr v-if="!pending && !rows.length">
            <td colspan="6" class="px-3 py-10 text-center text-[#a3a3a3]">
              沒有紀錄
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="flex items-center justify-center gap-3 text-sm">
      <button
        type="button"
        class="border border-[#d4d4d4] bg-white px-3 py-1.5 disabled:opacity-40"
        :disabled="page <= 1 || pending"
        @click="goToPage(page - 1)"
      >
        上一頁
      </button>
      <span class="text-[#525252]">第 {{ page }} / {{ totalPages }} 頁</span>
      <button
        type="button"
        class="border border-[#d4d4d4] bg-white px-3 py-1.5 disabled:opacity-40"
        :disabled="page >= totalPages || pending"
        @click="goToPage(page + 1)"
      >
        下一頁
      </button>
    </div>

    <Teleport to="body">
      <div v-if="detailRow" class="fixed inset-0 z-50">
        <div class="absolute inset-0 bg-black/40" @click="detailRow = null" />
        <aside class="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
          <div class="flex items-center justify-between border-b border-[#d4d4d4] px-5 py-4 sm:px-6">
            <h2 class="font-serif text-xl tracking-tight">異動詳細</h2>
            <button
              type="button"
              class="text-sm text-[#525252] transition-opacity hover:opacity-70"
              @click="detailRow = null"
            >
              關閉 ✕
            </button>
          </div>
          <div class="flex-1 space-y-4 overflow-y-auto px-5 py-5 text-sm sm:px-6">
            <div v-if="detailRow.old_data">
              <h3 class="mb-1 font-medium text-[#525252]">修改前</h3>
              <pre class="overflow-x-auto bg-[#f5f5f5] p-3 text-xs">{{ JSON.stringify(detailRow.old_data, null, 2) }}</pre>
            </div>
            <div v-if="detailRow.new_data">
              <h3 class="mb-1 font-medium text-[#525252]">修改後</h3>
              <pre class="overflow-x-auto bg-[#f5f5f5] p-3 text-xs">{{ JSON.stringify(detailRow.new_data, null, 2) }}</pre>
            </div>
          </div>
        </aside>
      </div>
    </Teleport>
  </div>
</template>
