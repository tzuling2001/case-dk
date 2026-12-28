<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 小夜曲 分類設定',
  description: '首頁 DxS《小夜曲》手風琴分類設定',
  noIndex: true,
})

const TABS = [
  { to: '/cms/serenade', label: '分類設定' },
  { to: '/cms/serenade/list', label: '集數資料' },
]

const supabase = useSupabase()
const loading = ref(true)
const saving = ref(false)
const message = ref('')
const error = ref('')
const categories = ref([])

async function load() {
  loading.value = true
  message.value = ''
  error.value = ''

  const { data, error: fetchError } = await supabase
    .from('serenade_categories')
    .select('id, title, sort_order')
    .order('sort_order', { ascending: true })

  loading.value = false

  if (fetchError) {
    error.value = toCmsErrorMessage(fetchError)
    return
  }

  categories.value = data || []
}

function addCategory() {
  const nextOrder = categories.value.reduce((max, c) => Math.max(max, c.sort_order ?? 0), -1) + 1
  categories.value.push({ id: null, title: '', sort_order: nextOrder })
}

async function removeCategory(index) {
  const category = categories.value[index]
  if (category.id) {
    if (!confirm(`確定刪除分類「${category.title}」？底下的集數資料不會被刪除，但會變成沒有分類。`)) return
    const { error: deleteError } = await supabase.from('serenade_categories').delete().eq('id', category.id)
    if (deleteError) {
      error.value = toCmsErrorMessage(deleteError)
      return
    }
  }
  categories.value.splice(index, 1)
}

async function save() {
  saving.value = true
  error.value = ''
  message.value = ''

  const toInsert = categories.value.filter(c => !c.id).map(c => ({ title: c.title, sort_order: c.sort_order }))
  const toUpdate = categories.value.filter(c => c.id)

  const [{ error: insertError }, ...updateResults] = await Promise.all([
    toInsert.length
      ? supabase.from('serenade_categories').insert(toInsert)
      : Promise.resolve({ error: null }),
    ...toUpdate.map(c =>
      supabase
        .from('serenade_categories')
        .update({ title: c.title, sort_order: c.sort_order, updated_at: new Date().toISOString() })
        .eq('id', c.id),
    ),
  ])

  saving.value = false

  const saveError = insertError || updateResults.find(r => r.error)?.error
  if (saveError) {
    error.value = toCmsErrorMessage(saveError)
    return
  }

  message.value = '已儲存'
  await load()
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-serif text-3xl tracking-tight">
        小夜曲
      </h1>
      <p class="mt-1 text-sm text-[#525252]">
        首頁 DxS 手風琴的分類設定
      </p>
    </div>

    <CmsSubTabs :tabs="TABS" />

    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>

    <section v-else class="w-full space-y-6 border border-[#d4d4d4] bg-white px-6 py-8 lg:p-10">
      <div class="flex items-center justify-between gap-4">
        <h2 class="text-base font-medium">分類（serenade_categories）</h2>
        <button
          type="button"
          class="border border-[#d4d4d4] bg-white px-3 py-1.5 text-xs text-[#525252] transition-colors hover:border-[#171717]"
          @click="addCategory"
        >
          + 新增分類
        </button>
      </div>

      <p class="text-xs text-[#a3a3a3]">
        標題只是前台顯示用的文字，分類跟集數資料是用固定的 id 關聯，改標題不會影響集數的對應。
        一個分類底下如果沒有任何集數資料，前台不會顯示這個分類。
      </p>

      <div class="space-y-3">
        <div
          v-for="(category, index) in categories"
          :key="category.id ?? `new-${index}`"
          class="grid gap-3 border border-[#e5e5e5] p-4 sm:grid-cols-[1fr_auto_auto]"
        >
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">分類標題（前台顯示）</span>
            <input
              v-model="category.title"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
              placeholder="Ordinary Notes"
            >
          </label>
          <label class="block w-28 space-y-1.5 text-sm">
            <span class="text-[#525252]">排序</span>
            <input
              v-model.number="category.sort_order"
              type="number"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
            >
          </label>
          <div class="flex items-end">
            <button
              type="button"
              class="w-full border border-red-300 px-3 py-2 text-xs text-red-600 transition-colors hover:bg-red-50 sm:w-auto"
              @click="removeCategory(index)"
            >
              刪除分類
            </button>
          </div>
        </div>

        <p v-if="!categories.length" class="text-sm text-[#a3a3a3]">
          還沒有分類，點右上角「+ 新增分類」開始。
        </p>
      </div>

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <button
        type="button"
        class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white transition-opacity disabled:opacity-50"
        :disabled="saving"
        @click="save"
      >
        {{ saving ? '儲存中…' : '儲存' }}
      </button>
    </section>
  </div>
</template>
