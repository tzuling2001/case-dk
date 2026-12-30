<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · INSIDE SEVENTEEN 文案設定',
  description: 'INSIDE SEVENTEEN 區塊的文案設定',
  noIndex: true,
})

const TABS = [
  { to: '/cms/inside-seventeen', label: '文案設定' },
  { to: '/cms/inside-seventeen/list', label: 'INSIDE SEVENTEEN 列表' },
]

function clampWords(value) {
  return value.trim().split(/\s+/).filter(Boolean).slice(0, 4).join(' ')
}

const supabase = useSupabase()
const loading = ref(true)
const saving = ref(false)
const message = ref('')
const error = ref('')
const title = ref('')

async function load() {
  loading.value = true
  message.value = ''
  error.value = ''

  const { data, error: fetchError } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'inside_seventeen')
    .maybeSingle()

  loading.value = false

  if (fetchError) {
    error.value = toCmsErrorMessage(fetchError)
    return
  }

  title.value = clampWords(String(data?.value?.title || ''))
}

async function save() {
  saving.value = true
  error.value = ''
  message.value = ''
  title.value = clampWords(title.value)

  const { error: saveError } = await supabase
    .from('site_settings')
    .upsert({
      key: 'inside_seventeen',
      value: { title: title.value },
      updated_at: new Date().toISOString(),
    }, { onConflict: 'key' })

  saving.value = false

  if (saveError) {
    error.value = toCmsErrorMessage(saveError)
    return
  }

  message.value = '已儲存'
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-serif text-3xl tracking-tight">
        INSIDE SEVENTEEN
      </h1>
      <p class="mt-1 text-sm text-[#525252]">
        INSIDE SEVENTEEN 區塊的文案設定與影片列表
      </p>
    </div>

    <CmsSubTabs :tabs="TABS" />

    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>

    <section v-else class="w-full max-w-md space-y-4 border border-[#d4d4d4] bg-white p-5 sm:p-6">
      <h2 class="text-base font-medium">區塊標題（inside_seventeen）</h2>
      <p class="text-xs text-[#a3a3a3]">
        這段文案跟「INSIDE SEVENTEEN 列表」的影片是同一個區塊，所以放在同一個分類底下管理。用空白分隔每個單字，前台會依序排進 4 欄，最多 4 個單字。
      </p>

      <label class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">標題（用空白分隔，最多 4 個單字）</span>
        <input
          v-model="title"
          placeholder="INSIDE SEVENTEEN"
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        >
      </label>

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
