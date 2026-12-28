<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 首頁影片',
  description: '首頁三支背景影片與封面管理',
  noIndex: true,
})

const supabase = useSupabase()
const loading = ref(true)
const saving = ref(false)
const message = ref('')
const error = ref('')

const slots = HOME_VIDEO_SLOTS
const videos = ref(normalizeHomeVideos())

const missingMp4 = computed(() =>
  slots.filter(({ key }) => !videos.value[key].mp4 && (videos.value[key].webm || videos.value[key].poster)),
)

async function load() {
  loading.value = true
  message.value = ''
  error.value = ''

  const { data, error: fetchError } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', HOME_VIDEO_SETTINGS_KEY)
    .maybeSingle()
  loading.value = false

  if (fetchError) {
    error.value = toCmsErrorMessage(fetchError)
    return
  }
  videos.value = normalizeHomeVideos(data?.value)
}

function patch(slot, field, value) {
  videos.value = { ...videos.value, [slot]: { ...videos.value[slot], [field]: value } }
  message.value = ''
}

async function save() {
  saving.value = true
  message.value = ''
  error.value = ''

  const { error: saveError } = await supabase
    .from('site_settings')
    .upsert(
      { key: HOME_VIDEO_SETTINGS_KEY, value: normalizeHomeVideos(videos.value), updated_at: new Date().toISOString() },
      { onConflict: 'key' },
    )
  saving.value = false

  if (saveError) {
    error.value = toCmsErrorMessage(saveError)
    return
  }
  message.value = '已儲存。重新部署前台後才會看到新影片。'
}

onMounted(load)
</script>

<template>
  <div class="w-full max-w-4xl space-y-8">
    <div>
      <h1 class="font-serif text-3xl tracking-tight">
        首頁影片
      </h1>
      <p class="mt-1 text-sm text-[#525252]">
        首頁三支背景影片。MP4 必填、WebM 選填（有的話瀏覽器會優先載入，檔案較小）；沒有 MP4 時前台只顯示封面圖。
      </p>
      <p class="mt-1 text-sm text-[#525252]">
        前台在部署時讀取設定，儲存後要到 GitHub Actions 重新執行部署才會更新。
      </p>
    </div>

    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>

    <template v-else>
      <section
        v-for="slot in slots"
        :key="slot.key"
        class="space-y-4 border border-[#d4d4d4] bg-white p-5 sm:p-6"
      >
        <div>
          <h2 class="text-base font-medium">{{ slot.label }}</h2>
          <p class="mt-0.5 text-xs text-[#737373]">{{ slot.hint }}</p>
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <div class="space-y-1.5 text-sm">
            <span class="text-[#525252]">MP4（必填）</span>
            <CmsVideoUploader
              :model-value="videos[slot.key].mp4"
              :folder="slot.key"
              accept="video/mp4"
              @update:model-value="patch(slot.key, 'mp4', $event)"
            />
          </div>
          <div class="space-y-1.5 text-sm">
            <span class="text-[#525252]">WebM（選填）</span>
            <CmsVideoUploader
              :model-value="videos[slot.key].webm"
              :folder="slot.key"
              accept="video/webm"
              @update:model-value="patch(slot.key, 'webm', $event)"
            />
          </div>
          <div class="space-y-1.5 text-sm">
            <span class="text-[#525252]">封面圖（選填，沒上傳時用預設封面）</span>
            <CmsImageUploader
              bucket="videos"
              :model-value="videos[slot.key].poster"
              @update:model-value="patch(slot.key, 'poster', $event)"
            />
          </div>
        </div>
      </section>

      <p v-if="missingMp4.length" class="text-sm text-amber-700">
        {{ missingMp4.map(slot => slot.label).join('、') }} 還沒有 MP4，前台只會顯示封面圖。
      </p>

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
