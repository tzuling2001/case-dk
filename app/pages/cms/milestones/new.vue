<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: '新增里程碑',
  description: '新增時間軸里程碑',
  noIndex: true,
})

const router = useRouter()
const supabase = useSupabase()
const pending = ref(false)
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

async function save() {
  pending.value = true
  message.value = ''
  const payload = {
    ...form.value,
    category: form.value.category || null,
    description: form.value.description || '',
    ko_text: form.value.ko_text || null,
    url: form.value.url || null,
    cover_img: form.value.cover_img || null,
    updated_at: new Date().toISOString(),
  }
  const { data, error } = await supabase
    .from('milestones')
    .insert(payload)
    .select('id')
    .single()
  pending.value = false

  if (error) {
    message.value = error.message
    return
  }
  await router.push(`/cms/milestones/${data.id}`)
}
</script>

<template>
  <div class="w-full space-y-6">
    <div>
      <NuxtLink to="/cms/milestones" class="text-sm text-[#525252] transition-opacity hover:opacity-70">
        ← 回到列表
      </NuxtLink>
      <h1 class="mt-3 font-serif text-3xl tracking-tight">
        新增里程碑
      </h1>
    </div>

    <p v-if="message" class="text-sm text-red-600">{{ message }}</p>

    <div class="border border-[#d4d4d4] bg-white p-5 sm:p-6">
      <CmsMilestoneForm
        v-model="form"
        submit-label="建立"
        :pending="pending"
        @submit="save"
      />
    </div>
  </div>
</template>
