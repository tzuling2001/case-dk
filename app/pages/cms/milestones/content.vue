<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 里程碑文案',
  description: '時間軸文案設定',
  noIndex: true,
})

const TABS = [
  { to: '/cms/milestones/content', label: '文案內容' },
  { to: '/cms/milestones', label: '列表資料' },
]

function emptyTimeline() {
  return { years: [], marks: { prefix: '', count: '', suffix: '' }, views: [] }
}

const supabase = useSupabase()
const loading = ref(true)
const saving = ref(false)
const message = ref('')
const error = ref('')

const timeline = ref(emptyTimeline())

async function load() {
  loading.value = true
  message.value = ''
  const { data, error: fetchError } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'timeline')
    .maybeSingle()
  loading.value = false

  if (fetchError) {
    error.value = fetchError.message
    return
  }
  const value = data?.value
  timeline.value = {
    ...emptyTimeline(),
    ...value,
    marks: { ...emptyTimeline().marks, ...value?.marks },
    years: [...(value?.years || [])],
    views: [...(value?.views || [])],
  }
}

function addYear() {
  timeline.value.years.push(new Date().getFullYear())
}
function removeYear(index) {
  timeline.value.years.splice(index, 1)
}

function addView() {
  timeline.value.views.push('')
}
function removeView(index) {
  timeline.value.views.splice(index, 1)
}

async function save() {
  saving.value = true
  error.value = ''
  message.value = ''
  const { error: saveError } = await supabase
    .from('site_settings')
    .upsert({
      key: 'timeline',
      value: {
        years: timeline.value.years.map(year => Number(year) || 0),
        marks: { ...timeline.value.marks },
        views: [...timeline.value.views],
      },
      updated_at: new Date().toISOString(),
    }, { onConflict: 'key' })
  saving.value = false

  if (saveError) {
    error.value = saveError.message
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
        里程碑
      </h1>
      <p class="mt-1 text-sm text-[#525252]">
        時間軸的文案設定與里程碑資料列表
      </p>
    </div>

    <CmsSubTabs :tabs="TABS" />

    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>

    <section v-else class="w-full max-w-3xl space-y-4 border border-[#d4d4d4] bg-white p-5 sm:p-6">
      <h2 class="text-base font-medium">時間軸（timeline）</h2>

      <div class="space-y-2">
        <span class="text-sm text-[#525252]">年份</span>
        <div class="flex flex-wrap gap-2">
          <div
            v-for="(year, index) in timeline.years"
            :key="index"
            class="flex items-center gap-1"
          >
            <input
              v-model="timeline.years[index]"
              type="number"
              class="w-24 border border-[#d4d4d4] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
            >
            <button
              type="button"
              class="border border-red-300 px-2 py-2 text-xs text-red-600 transition-colors hover:bg-red-50"
              @click="removeYear(index)"
            >
              ×
            </button>
          </div>
        </div>
        <button
          type="button"
          class="border border-[#d4d4d4] bg-white px-3 py-1.5 text-xs text-[#525252] transition-colors hover:border-[#171717]"
          @click="addYear"
        >
          + 新增年份
        </button>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <label class="block space-y-1.5 text-sm">
          <span class="text-[#525252]">標記前綴（prefix）</span>
          <input
            v-model="timeline.marks.prefix"
            class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          >
        </label>
        <label class="block space-y-1.5 text-sm">
          <span class="text-[#525252]">標記數字（count）</span>
          <input
            v-model="timeline.marks.count"
            class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          >
        </label>
        <label class="block space-y-1.5 text-sm">
          <span class="text-[#525252]">標記後綴（suffix）</span>
          <input
            v-model="timeline.marks.suffix"
            class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          >
        </label>
      </div>

      <div class="space-y-2">
        <span class="text-sm text-[#525252]">檢視模式（views）</span>
        <div
          v-for="(view, index) in timeline.views"
          :key="index"
          class="flex items-center gap-2"
        >
          <input
            v-model="timeline.views[index]"
            class="w-full max-w-xs border border-[#d4d4d4] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
          >
          <button
            type="button"
            class="border border-red-300 px-3 py-2 text-xs text-red-600 transition-colors hover:bg-red-50"
            @click="removeView(index)"
          >
            刪除
          </button>
        </div>
        <button
          type="button"
          class="border border-[#d4d4d4] bg-white px-3 py-1.5 text-xs text-[#525252] transition-colors hover:border-[#171717]"
          @click="addView"
        >
          + 新增檢視模式
        </button>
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
