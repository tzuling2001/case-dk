<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: '編輯里程碑',
  description: '編輯時間軸里程碑',
  noIndex: true,
})

const route = useRoute()
const router = useRouter()
const supabase = useSupabase()
const id = computed(() => String(route.params.id))

const pending = ref(false)
const loading = ref(true)
const message = ref('')
const form = ref({
  date: '',
  category: '',
  title: '',
  description: '',
  ko_text: '',
  url: '',
  cover_img: '',
  sort_order: 0,
})

async function load() {
  loading.value = true
  message.value = ''
  const { data, error } = await supabase
    .from('milestones')
    .select('date, category, title, description, ko_text, url, cover_img, sort_order')
    .eq('id', id.value)
    .maybeSingle()
  loading.value = false

  if (error) {
    message.value = error.message
    return
  }
  if (!data) {
    message.value = '找不到這筆資料'
    return
  }
  form.value = {
    date: data.date || '',
    category: data.category || '',
    title: data.title || '',
    description: data.description || '',
    ko_text: data.ko_text || '',
    url: data.url || '',
    cover_img: data.cover_img || '',
    sort_order: data.sort_order ?? 0,
  }
}

async function save() {
  pending.value = true
  message.value = ''
  const payload = {
    date: form.value.date,
    category: form.value.category || null,
    title: form.value.title,
    description: form.value.description || '',
    ko_text: form.value.ko_text || null,
    url: form.value.url || null,
    cover_img: form.value.cover_img || null,
    sort_order: form.value.sort_order ?? 0,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase
    .from('milestones')
    .update(payload)
    .eq('id', id.value)
  pending.value = false

  if (error) {
    message.value = error.message
    return
  }
  message.value = '已儲存'
}

async function remove() {
  if (!confirm(`確定刪除「${form.value.title}」？`)) return
  pending.value = true
  const { error } = await supabase.from('milestones').delete().eq('id', id.value)
  pending.value = false
  if (error) {
    message.value = error.message
    return
  }
  await router.push('/cms')
}

onMounted(load)
watch(id, load)
</script>

<template>
  <div class="w-full space-y-6">
    <div>
      <NuxtLink to="/cms/milestones" class="text-sm text-[#525252] transition-opacity hover:opacity-70">
        ← 回到列表
      </NuxtLink>
      <h1 class="mt-3 font-serif text-3xl tracking-tight">
        編輯里程碑
      </h1>
      <p class="mt-1 break-all text-xs text-[#a3a3a3]">{{ id }}</p>
    </div>

    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>
    <p
      v-else-if="message"
      class="text-sm"
      :class="message === '已儲存' ? 'text-emerald-700' : 'text-red-600'"
    >
      {{ message }}
    </p>

    <div v-if="!loading" class="border border-[#d4d4d4] bg-white p-5 sm:p-6">
      <CmsMilestoneForm
        v-model="form"
        submit-label="儲存變更"
        :pending="pending"
        @submit="save"
      >
        <template #actions>
          <button
            type="button"
            class="border border-red-300 px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
            :disabled="pending"
            @click="remove"
          >
            刪除
          </button>
        </template>
      </CmsMilestoneForm>
    </div>
  </div>
</template>
