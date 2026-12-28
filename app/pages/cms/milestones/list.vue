<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 里程碑',
  description: '里程碑資料管理',
  noIndex: true,
})

const TABS = [
  { to: '/cms/milestones', label: '文案內容' },
  { to: '/cms/milestones/list', label: '列表資料' },
]

const supabase = useSupabase()
const { app } = useRuntimeConfig()

const {
  rows, page, totalCount, totalPages, pending, message, search: q, pageSize, load, goToPage, reload,
} = useCmsPage({
  table: 'milestones',
  select: 'id, date, category, title, description, url, cover_img, sort_order, updated_at',
  order: [{ column: 'date', ascending: false }, { column: 'sort_order', ascending: true }],
  pageSize: 20,
  searchColumns: ['title', 'category', 'description'],
})

function emptyForm() {
  return {
    date: '',
    category: '',
    title: '',
    description: '',
    url: '',
    cover_img: '',
    sort_order: 0,
  }
}

// 新增（頁面最上方，預設收合）
const addOpen = ref(false)
const addForm = ref(emptyForm())
const addPending = ref(false)
const addMessage = ref('')

function openAdd() {
  addForm.value = emptyForm()
  addMessage.value = ''
  addOpen.value = true
}

function closeAdd() {
  addOpen.value = false
}

async function createRow() {
  addPending.value = true
  addMessage.value = ''
  const payload = {
    ...addForm.value,
    category: addForm.value.category || null,
    description: addForm.value.description || '',
    url: addForm.value.url || null,
    cover_img: addForm.value.cover_img || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase.from('milestones').insert(payload)
  addPending.value = false

  if (error) {
    addMessage.value = toCmsErrorMessage(error)
    return
  }
  addForm.value = emptyForm()
  addOpen.value = false
  await load()
}

// 編輯（側邊展開面板）
const editOpen = ref(false)
const editId = ref(null)
const editForm = ref(emptyForm())
const editPending = ref(false)
const editMessage = ref('')

function openEdit(row) {
  editId.value = row.id
  editForm.value = {
    date: row.date || '',
    category: row.category || '',
    title: row.title || '',
    description: row.description || '',
    url: row.url || '',
    cover_img: row.cover_img || '',
    sort_order: row.sort_order ?? 0,
  }
  editMessage.value = ''
  editOpen.value = true
}

function closeEdit() {
  editOpen.value = false
  editId.value = null
}

async function saveEdit() {
  if (!editId.value) return
  editPending.value = true
  editMessage.value = ''
  const payload = {
    date: editForm.value.date,
    category: editForm.value.category || null,
    title: editForm.value.title,
    description: editForm.value.description || '',
    url: editForm.value.url || null,
    cover_img: editForm.value.cover_img || null,
    sort_order: editForm.value.sort_order ?? 0,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase
    .from('milestones')
    .update(payload)
    .eq('id', editId.value)
  editPending.value = false

  if (error) {
    editMessage.value = toCmsErrorMessage(error)
    return
  }
  await reload()
  closeEdit()
}

async function remove(row) {
  if (!confirm(`確定刪除「${row.title}」？`)) return
  const { error } = await supabase.from('milestones').delete().eq('id', row.id)
  if (error) {
    message.value = toCmsErrorMessage(error)
    return
  }
  await reload()
  if (editId.value === row.id) closeEdit()
}

async function removeFromPanel() {
  const row = rows.value.find(item => item.id === editId.value)
  if (!row) return
  await remove(row)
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

    <div class="border border-[#d4d4d4] bg-white p-5 sm:p-6">
      <div class="flex items-center justify-between gap-4">
        <h2 class="font-serif text-lg tracking-tight">新增里程碑</h2>
        <div class="flex items-center gap-2">
          <CmsBatchImportButton schema-key="milestones" @imported="load" />
          <button
            v-if="!addOpen"
            type="button"
            class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white"
            @click="openAdd"
          >
            新增里程碑
          </button>
          <button
            v-else
            type="button"
            class="text-sm text-[#525252] transition-opacity hover:opacity-70"
            @click="closeAdd"
          >
            收合 ✕
          </button>
        </div>
      </div>
      <template v-if="addOpen">
        <p v-if="addMessage" class="mt-2 text-sm text-red-600">{{ addMessage }}</p>
        <div class="mt-4">
          <CmsMilestoneForm
            v-model="addForm"
            submit-label="新增"
            :pending="addPending"
            @submit="createRow"
          />
        </div>
      </template>
    </div>

    <div class="flex flex-wrap items-end justify-between gap-4">
      <p class="text-sm text-[#525252]">
        共 {{ totalCount }} 筆 · 本頁顯示 {{ rows.length }} 筆
      </p>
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
            v-for="row in rows"
            :key="row.id"
            class="cursor-pointer border-b border-[#e5e5e5] last:border-0 hover:bg-[#f5f5f5]"
            @click="openEdit(row)"
          >
            <td class="px-3 py-2">
              <img
                v-if="row.cover_img"
                :src="withBase(app.baseURL, milestoneCover(row.cover_img))"
                alt=""
                class="h-12 w-20 object-cover bg-neutral-200"
                loading="lazy"
                referrerpolicy="no-referrer"
              >
              <span v-else class="flex h-12 w-20 items-center justify-center bg-neutral-100 text-xs text-[#a3a3a3]">無圖</span>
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
                <button
                  type="button"
                  class="text-[#171717] underline-offset-2 hover:underline"
                  @click.stop="openEdit(row)"
                >
                  編輯
                </button>
                <button
                  type="button"
                  class="text-red-600/80 underline-offset-2 hover:underline"
                  @click.stop="remove(row)"
                >
                  刪除
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!pending && !rows.length">
            <td colspan="5" class="px-3 py-10 text-center text-[#a3a3a3]">
              沒有符合的資料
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
      <div v-if="editOpen" class="fixed inset-0 z-50">
        <div
          class="absolute inset-0 bg-black/40"
          @click="closeEdit"
        />
        <aside
          class="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col bg-white shadow-xl"
        >
          <div class="flex items-center justify-between border-b border-[#d4d4d4] px-5 py-4 sm:px-6">
            <h2 class="font-serif text-xl tracking-tight">編輯里程碑</h2>
            <button
              type="button"
              class="text-sm text-[#525252] transition-opacity hover:opacity-70"
              @click="closeEdit"
            >
              關閉 ✕
            </button>
          </div>

          <div class="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <p
              v-if="editMessage"
              class="mb-4 text-sm text-red-600"
            >
              {{ editMessage }}
            </p>
            <CmsMilestoneForm
              v-model="editForm"
              submit-label="儲存變更"
              :pending="editPending"
              @submit="saveEdit"
            >
              <template #actions>
                <button
                  type="button"
                  class="border border-red-300 px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
                  :disabled="editPending"
                  @click="removeFromPanel"
                >
                  刪除
                </button>
              </template>
            </CmsMilestoneForm>
          </div>
        </aside>
      </div>
    </Teleport>
  </div>
</template>
