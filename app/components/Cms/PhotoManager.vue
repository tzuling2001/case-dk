<script setup>
/** 照片牆與手幅共用的管理介面：新增、編輯、刪除；multiple 時可一次上傳多張 */
const props = defineProps({
  /** photos 或 slogans */
  table: { type: String, required: true },
  /** 項目名稱，用在按鈕與標題，例如「照片」 */
  itemLabel: { type: String, required: true },
  /** [{ key, label }] */
  imageFields: { type: Array, required: true },
  /** 一次選多張，每張各成一筆（只適用單一圖片欄位） */
  multiple: { type: Boolean, default: false },
})

const supabase = useSupabase()
const upload = useImageUpload(() => ({ bucket: 'photos', maxSize: 1600 }))
const imageKeys = props.imageFields.map(({ key }) => key)

const {
  rows, page, totalCount, totalPages, pending, message, search, load, goToPage, reload,
} = useCmsPage({
  table: props.table,
  select: ['id', ...imageKeys, 'alt', 'url', 'sort_order'].join(', '),
  order: [{ column: 'sort_order' }, { column: 'created_at' }, { column: 'id' }],
  pageSize: 30,
  searchColumns: ['alt', 'url'],
})

const emptyForm = () => ({ ...Object.fromEntries(imageKeys.map((key) => [key, ''])), alt: '', url: '', sort_order: 0 })

const toPayload = (form) => ({
  ...Object.fromEntries(imageKeys.map((key) => [key, form[key]])),
  alt: form.alt.trim(),
  url: form.url || null,
  sort_order: form.sort_order,
})

/** 新項目排在最後面 */
async function nextSortOrder() {
  const { data, error } = await supabase
    .from(props.table)
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
  if (error) throw error
  return (data[0]?.sort_order ?? 0) + 1
}

// 編輯與新增共用側邊面板；editId 為 null 代表新增
const panelOpen = ref(false)
const editId = ref(null)
const form = ref(emptyForm())
const saving = ref(false)
const panelMessage = ref('')

function openPanel(id, values) {
  editId.value = id
  form.value = values
  panelMessage.value = ''
  panelOpen.value = true
}

async function openAdd() {
  try {
    openPanel(null, { ...emptyForm(), sort_order: await nextSortOrder() })
  } catch (error) {
    message.value = toCmsErrorMessage(error)
  }
}

const openEdit = (row) => openPanel(row.id, {
  ...Object.fromEntries(imageKeys.map((key) => [key, row[key] || ''])),
  alt: row.alt || '',
  url: row.url || '',
  sort_order: row.sort_order,
})

function closePanel() {
  panelOpen.value = false
}

async function save() {
  saving.value = true
  panelMessage.value = ''
  const query = supabase.from(props.table)
  const { error } = await (editId.value
    ? query.update(toPayload(form.value)).eq('id', editId.value)
    : query.insert(toPayload(form.value)))
  saving.value = false

  if (error) {
    panelMessage.value = toCmsErrorMessage(error)
    return
  }
  closePanel()
  await reload()
}

async function remove(row) {
  if (!confirm(`確定刪除這筆${props.itemLabel}？`)) return
  const { error } = await supabase.from(props.table).delete().eq('id', row.id)
  if (error) {
    message.value = toCmsErrorMessage(error)
    return
  }
  await reload()
}

// 一次上傳多張
const batchInput = ref(null)
const batchProgress = ref('')
const batchErrors = ref([])

async function uploadBatch(event) {
  const files = [...(event.target.files || [])]
  event.target.value = ''
  if (!files.length) return

  batchErrors.value = []
  const results = []
  // 逐張處理：同時縮很多張手機原圖會吃滿記憶體
  for (const [index, file] of files.entries()) {
    batchProgress.value = `上傳中 ${index + 1}／${files.length}`
    results.push({ name: file.name, ...(await upload(file)) })
  }

  const uploaded = results.filter(({ url }) => url)
  const failed = results.filter(({ error }) => error).map(({ name, error }) => `${name}：${error}`)

  if (uploaded.length) {
    try {
      const start = await nextSortOrder()
      const { error } = await supabase
        .from(props.table)
        .insert(uploaded.map(({ url }, index) => ({ [imageKeys[0]]: url, sort_order: start + index })))
      if (error) throw error
    } catch (error) {
      failed.push(toCmsErrorMessage(error))
    }
  }
  batchErrors.value = failed
  batchProgress.value = ''
  await reload()
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-[#525252]">共 {{ totalCount }} 筆 · 本頁顯示 {{ rows.length }} 筆</p>
      <div class="flex items-center gap-2">
        <template v-if="multiple">
          <button
            type="button"
            class="border border-[#d4d4d4] bg-white px-4 py-2 text-sm transition-colors hover:border-[#171717] disabled:opacity-50"
            :disabled="Boolean(batchProgress)"
            @click="batchInput.click()"
          >
            {{ batchProgress || '一次上傳多張' }}
          </button>
          <input ref="batchInput" type="file" accept="image/*" multiple class="hidden" @change="uploadBatch">
        </template>
        <button type="button" class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white" @click="openAdd">
          新增{{ itemLabel }}
        </button>
      </div>
    </div>

    <ul v-if="batchErrors.length" class="space-y-1 text-sm text-red-600" role="alert">
      <li v-for="error in batchErrors" :key="error">{{ error }}</li>
    </ul>

    <input
      v-model="search"
      type="search"
      placeholder="搜尋替代文字／連結"
      class="w-full border border-[#d4d4d4] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
    >

    <p v-if="message" class="text-sm text-red-600">{{ message }}</p>
    <p v-else-if="pending" class="text-sm text-[#525252]">載入中…</p>

    <div class="overflow-x-auto border border-[#d4d4d4] bg-white">
      <table class="min-w-full text-left text-sm">
        <thead class="border-b border-[#d4d4d4] bg-[#f5f5f5] text-[#525252]">
          <tr>
            <th class="px-3 py-3 font-medium">排序</th>
            <th class="px-3 py-3 font-medium">預覽</th>
            <th class="px-3 py-3 font-medium">替代文字</th>
            <th class="px-3 py-3 font-medium">連結</th>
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
            <td class="px-3 py-2 tabular-nums">{{ row.sort_order }}</td>
            <td class="px-3 py-2">
              <div class="flex gap-0.5">
                <img
                  v-for="key in imageKeys"
                  :key="key"
                  :src="row[key]"
                  alt=""
                  class="h-16 w-12 bg-neutral-200 object-cover"
                  loading="lazy"
                >
              </div>
            </td>
            <td class="max-w-xs px-3 py-2">
              <template v-if="row.alt">{{ row.alt }}</template>
              <span v-else class="text-amber-700">未填</span>
            </td>
            <td class="max-w-xs px-3 py-2 text-[#525252]">
              <span class="line-clamp-1 break-all">{{ photoPlatform(row.url) || row.url || '—' }}</span>
            </td>
            <td class="whitespace-nowrap px-3 py-2">
              <div class="flex items-center gap-2">
                <button type="button" class="underline-offset-2 hover:underline" @click.stop="openEdit(row)">編輯</button>
                <button type="button" class="text-red-600/80 underline-offset-2 hover:underline" @click.stop="remove(row)">刪除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!pending && !rows.length">
            <td colspan="5" class="px-3 py-10 text-center text-[#a3a3a3]">沒有符合的資料</td>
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
      <div v-if="panelOpen" class="fixed inset-0 z-50 font-noto text-[#171717]">
        <div class="absolute inset-0 bg-black/40" @click="closePanel" />
        <aside class="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
          <div class="flex items-center justify-between border-b border-[#d4d4d4] px-5 py-4 sm:px-6">
            <h2 class="font-serif text-xl tracking-tight">{{ editId ? '編輯' : '新增' }}{{ itemLabel }}</h2>
            <button type="button" class="text-sm text-[#525252] transition-opacity hover:opacity-70" @click="closePanel">
              關閉 ✕
            </button>
          </div>
          <div class="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <p v-if="panelMessage" class="mb-4 text-sm text-red-600" role="alert">{{ panelMessage }}</p>
            <CmsPhotoForm
              v-model="form"
              :image-fields="imageFields"
              :submit-label="editId ? '儲存變更' : '新增'"
              :pending="saving"
              @submit="save"
            />
          </div>
        </aside>
      </div>
    </Teleport>
  </div>
</template>
