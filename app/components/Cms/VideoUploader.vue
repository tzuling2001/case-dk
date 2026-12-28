<script setup>
/**
 * 影片上傳：選檔或拖曳 → 上傳到 Supabase Storage → 回傳 public URL（v-model）
 * accept 限定格式（例如 video/mp4），folder 決定 bucket 內的資料夾
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  bucket: { type: String, default: 'videos' },
  folder: { type: String, default: '' },
  accept: { type: String, default: 'video/mp4' },
})

const emit = defineEmits(['update:modelValue'])

const MAX_BYTES = 50 * 1024 * 1024

const supabase = useSupabase()
const uploading = ref(false)
const uploadError = ref('')
const dragOver = ref(false)
const fileInput = ref(null)

const acceptedTypes = computed(() => props.accept.split(',').map((type) => type.trim()))
const formatLabel = computed(() => acceptedTypes.value.map((type) => type.replace('video/', '').toUpperCase()).join('／'))

const validate = (file) => {
  if (!file) return '請選擇影片檔案'
  if (!acceptedTypes.value.includes(file.type)) return `請選擇 ${formatLabel.value} 影片`
  if (file.size > MAX_BYTES) return `檔案 ${(file.size / 1024 / 1024).toFixed(1)} MB，超過 50 MB 上限`
  return ''
}

const buildPath = (file) => {
  const ext = file.name.split('.').pop().toLowerCase()
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  return props.folder ? `${props.folder}/${name}` : name
}

async function uploadFile(file) {
  const invalid = validate(file)
  if (invalid) {
    uploadError.value = invalid
    return
  }

  uploading.value = true
  uploadError.value = ''
  const path = buildPath(file)

  const { error } = await supabase.storage
    .from(props.bucket)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000' })
  uploading.value = false

  if (error) {
    uploadError.value = toCmsErrorMessage(error)
    return
  }

  const { data } = supabase.storage.from(props.bucket).getPublicUrl(path)
  emit('update:modelValue', data.publicUrl)
}

function onFileChange(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  uploadFile(file)
}

function openFilePicker() {
  if (uploading.value) return
  fileInput.value?.click()
}

function onDrop(event) {
  dragOver.value = false
  uploadFile(event.dataTransfer?.files?.[0])
}
</script>

<template>
  <div>
    <div
      class="relative flex aspect-video w-full items-center justify-center overflow-hidden border-2 border-dashed bg-neutral-50 transition-colors"
      :class="dragOver ? 'border-[#171717] bg-neutral-100' : 'border-[#d4d4d4]'"
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop.prevent="onDrop"
    >
      <video
        v-if="modelValue"
        :key="modelValue"
        :src="modelValue"
        class="h-full w-full bg-black object-contain"
        muted
        loop
        playsinline
        controls
        preload="metadata"
      />
      <button
        v-else
        type="button"
        class="flex h-full w-full flex-col items-center justify-center gap-1 px-4 text-center text-[#a3a3a3] transition-colors hover:text-[#171717]"
        :disabled="uploading"
        @click="openFilePicker"
      >
        <span class="text-sm">{{ uploading ? '上傳中…' : `點擊選擇或拖曳 ${formatLabel} 到此` }}</span>
        <span class="text-xs">單檔 50 MB 以內</span>
      </button>

      <div
        v-if="uploading && modelValue"
        class="absolute inset-0 flex items-center justify-center bg-white/70 text-sm text-[#525252]"
      >
        上傳中…
      </div>

      <div v-if="modelValue && !uploading" class="absolute right-2 top-2 flex gap-1">
        <button
          type="button"
          class="border border-[#d4d4d4] bg-white px-2 py-1 text-xs text-[#525252] hover:border-[#171717]"
          @click.stop="openFilePicker"
        >
          更換
        </button>
        <button
          type="button"
          class="border border-[#d4d4d4] bg-white px-2 py-1 text-xs text-red-600/80 hover:bg-red-50"
          @click.stop="emit('update:modelValue', '')"
        >
          移除
        </button>
      </div>

      <input
        ref="fileInput"
        type="file"
        :accept="accept"
        class="hidden"
        :disabled="uploading"
        @change="onFileChange"
      >
    </div>
    <p v-if="uploadError" class="mt-1.5 text-sm text-red-600">{{ uploadError }}</p>
  </div>
</template>
