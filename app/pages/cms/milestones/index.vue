<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 里程碑文案',
  description: '時間軸文案設定',
  noIndex: true,
})

const TABS = [
  { to: '/cms/milestones', label: '文案內容' },
  { to: '/cms/milestones/list', label: '列表資料' },
]

function emptyTimeline() {
  return {
    years: [],
    marks: { prefix: '', count: '', suffix: '' },
    views: [],
    skipTo: '',
  }
}

const supabase = useSupabase()
const loading = ref(true)
const saving = ref(false)
const message = ref('')
const error = ref('')
const timeline = ref(emptyTimeline())
const milestoneOptions = ref([])

async function loadMilestones() {
  const { data } = await supabase
    .from('milestones')
    .select('id, date, title, category')
    .order('date', { ascending: false })
    .order('sort_order', { ascending: true })

  milestoneOptions.value = data || []
}

async function load() {
  loading.value = true
  message.value = ''
  error.value = ''

  const [{ data, error: fetchError }] = await Promise.all([
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'timeline')
      .maybeSingle(),
    loadMilestones(),
  ])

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
    skipTo: value?.skipTo ? String(value.skipTo) : '',
  }
}

function addYear() {
  timeline.value.years.push(new Date().getFullYear())
}

function removeYear(index) {
  timeline.value.years.splice(index, 1)
}

function optionLabel(row) {
  const parts = [row.date, row.category, row.title].filter(Boolean)
  return parts.join(' · ')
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
        // 保留既有 views，避免儲存時覆蓋前台仍在使用的資料
        views: [...timeline.value.views],
        skipTo: timeline.value.skipTo || '',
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
        時間軸年份與標記文案
      </p>
    </div>

    <CmsSubTabs :tabs="TABS" />

    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>

    <section v-else class="w-full space-y-10 border border-[#d4d4d4] bg-white px-6 lg:p-10 2xl:px-30">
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

      <label class="block max-w-xl space-y-1.5 text-sm">
        <span class="text-[#525252]">快速跳轉（skipTo）</span>
        <select
          v-model="timeline.skipTo"
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        >
          <option value="">
            不設定
          </option>
          <option
            v-for="row in milestoneOptions"
            :key="row.id"
            :value="String(row.id)"
          >
            {{ optionLabel(row) }}
          </option>
        </select>
        <span class="block text-xs text-[#a3a3a3]">
          從前台點擊「快速跳轉」時，會跳到這筆里程碑
        </span>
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
