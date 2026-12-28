<script setup>
definePageMeta({ layout: 'cms' })
usePageSeo({ title: 'CMS · 入口堆疊', description: 'Photos 入口的堆疊照片', noIndex: true })

const supabase = useSupabase()
const loading = ref(true)
const loadFailed = ref(false)
const saving = ref(false)
const message = ref('')
const error = ref('')

/** 補滿固定格數，空字串代表還沒上傳 */
const toSlots = (images) => Array.from({ length: PHOTO_STACK_LIMIT }, (_, index) => images[index] ?? '')
const slots = ref(toSlots([]))
const filledCount = computed(() => slots.value.filter(Boolean).length)

async function load() {
  const { data, error: fetchError } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', PHOTO_STACK_KEY)
    .maybeSingle()
  loading.value = false
  if (fetchError) {
    // 不顯示表單，避免用空白內容蓋掉既有設定
    loadFailed.value = true
    error.value = toCmsErrorMessage(fetchError)
    return
  }
  slots.value = toSlots(photoStackImages(data?.value))
}

function patch(index, value) {
  slots.value = slots.value.map((image, i) => (i === index ? value : image))
  message.value = ''
}

async function save() {
  saving.value = true
  message.value = ''
  error.value = ''
  const images = slots.value.filter(Boolean)
  const { error: saveError } = await supabase
    .from('site_settings')
    .upsert({ key: PHOTO_STACK_KEY, value: { images } }, { onConflict: 'key' })
  saving.value = false

  if (saveError) {
    error.value = toCmsErrorMessage(saveError)
    return
  }
  slots.value = toSlots(images)
  message.value = '已儲存。重新部署前台後才會看到。'
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <CmsPhotoHeading />

    <p class="text-sm text-[#525252]">
      電腦版在 /photos 移動滑鼠時，照片會依序跟著游標堆疊出現（手機與平板不顯示）。最多 {{ PHOTO_STACK_LIMIT }} 張，目前 {{ filledCount }} 張。
    </p>

    <p v-if="message" class="text-sm text-emerald-700" role="status">{{ message }}</p>
    <p v-if="error" class="text-sm text-red-600" role="alert">{{ error }}</p>
    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>

    <template v-else-if="!loadFailed">
      <ol class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <li v-for="(image, index) in slots" :key="index" class="space-y-1.5 text-sm">
          <span class="text-[#525252]">第 {{ index + 1 }} 張</span>
          <CmsImageUploader
            bucket="photos"
            :max-size="800"
            :model-value="image"
            @update:model-value="patch(index, $event)"
          />
        </li>
      </ol>

      <button
        type="button"
        class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white transition-opacity disabled:opacity-50"
        :disabled="saving"
        @click="save"
      >
        {{ saving ? '儲存中…' : '儲存' }}
      </button>
    </template>
  </div>
</template>
