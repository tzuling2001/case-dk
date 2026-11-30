<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: '新增翻唱',
  description: '新增翻唱影片',
  noIndex: true,
})

const router = useRouter()
const supabase = useSupabase()
const pending = ref(false)
const message = ref('')

const form = ref({
  date: '',
  title: '',
  original: '',
  video_id: '',
  url: '',
  thumb: '',
})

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
  const { data, error } = await supabase
    .from('covers')
    .insert(payload)
    .select('id')
    .single()
  pending.value = false

  if (error) {
    message.value = error.message
    return
  }
  await router.push(`/cms/covers/${data.id}`)
}
</script>

<template>
  <div class="w-full space-y-6">
    <div>
      <NuxtLink to="/cms/covers" class="text-sm text-[#525252] transition-opacity hover:opacity-70">
        ← 回到列表
      </NuxtLink>
      <h1 class="mt-3 font-serif text-3xl tracking-tight">
        新增翻唱
      </h1>
    </div>

    <p v-if="message" class="text-sm text-red-600">{{ message }}</p>

    <div class="border border-[#d4d4d4] bg-white p-5 sm:p-6">
      <CmsCoverForm
        v-model="form"
        submit-label="建立"
        :pending="pending"
        @submit="save"
      />
    </div>
  </div>
</template>
