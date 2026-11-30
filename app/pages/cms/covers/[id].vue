<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: '編輯翻唱',
  description: '編輯翻唱影片',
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
  title: '',
  original: '',
  video_id: '',
  url: '',
  thumb: '',
})

async function load() {
  loading.value = true
  message.value = ''
  const { data, error } = await supabase
    .from('covers')
    .select('date, title, original, video_id, url, thumb')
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
    title: data.title || '',
    original: data.original || '',
    video_id: data.video_id || '',
    url: data.url || '',
    thumb: data.thumb || '',
  }
}

async function save() {
  pending.value = true
  message.value = ''
  const payload = {
    date: form.value.date,
    title: form.value.title,
    original: form.value.original || '',
    video_id: form.value.video_id || null,
    url: form.value.url || null,
    thumb: form.value.thumb || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase
    .from('covers')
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
  const { error } = await supabase.from('covers').delete().eq('id', id.value)
  pending.value = false
  if (error) {
    message.value = error.message
    return
  }
  await router.push('/cms/covers')
}

onMounted(load)
watch(id, load)
</script>

<template>
  <div class="w-full space-y-6">
    <div>
      <NuxtLink to="/cms/covers" class="text-sm text-[#525252] transition-opacity hover:opacity-70">
        ← 回到列表
      </NuxtLink>
      <h1 class="mt-3 font-serif text-3xl tracking-tight">
        編輯翻唱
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
      <CmsCoverForm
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
      </CmsCoverForm>
    </div>
  </div>
</template>
