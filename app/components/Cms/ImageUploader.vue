<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  bucket: {
    type: String,
    default: 'milestones',
  },
})

const emit = defineEmits(['update:modelValue'])

const supabase = useSupabase()
const uploading = ref(false)
const uploadError = ref('')
const dragOver = ref(false)
const fileInput = ref(null)

async function uploadFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    uploadError.value = '請選擇圖片檔案'
    return
  }

  uploading.value = true
  uploadError.value = ''
  const ext = file.name.split('.').pop()
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage.from(props.bucket).upload(path, file)
  if (error) {
    uploading.value = false
    uploadError.value = toCmsErrorMessage(error)
    return
  }

  const { data } = supabase.storage.from(props.bucket).getPublicUrl(path)
  emit('update:modelValue', data.publicUrl)
  uploading.value = false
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
  const file = event.dataTransfer?.files?.[0]
  uploadFile(file)
}
</script>

<template>
  <div>
    <div
      class="relative flex aspect-[344/170] w-full max-w-md items-center justify-center overflow-hidden border-2 border-dashed bg-neutral-50 transition-colors"
      :class="dragOver ? 'border-[#171717] bg-neutral-100' : 'border-[#d4d4d4]'"
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop.prevent="onDrop"
    >
      <img
        v-if="modelValue"
        :src="modelValue"
        alt=""
        class="h-full w-full cursor-pointer object-contain"
        referrerpolicy="no-referrer"
        @click="openFilePicker"
      >
      <button
        v-else
        type="button"
        class="flex h-full w-full flex-col items-center justify-center gap-1 text-[#a3a3a3] transition-colors hover:text-[#171717]"
        :disabled="uploading"
        @click="openFilePicker"
      >
        <span class="text-sm">{{ uploading ? '上傳中…' : '點擊選擇或拖曳圖片到此' }}</span>
      </button>

      <div
        v-if="uploading && modelValue"
        class="absolute inset-0 flex items-center justify-center bg-white/70 text-sm text-[#525252]"
      >
        上傳中…
      </div>

      <button
        v-if="modelValue && !uploading"
        type="button"
        class="absolute right-2 top-2 border border-[#d4d4d4] bg-white px-2 py-1 text-xs text-red-600/80 hover:bg-red-50"
        @click.stop="emit('update:modelValue', '')"
      >
        移除
      </button>

      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="hidden"
        :disabled="uploading"
        @change="onFileChange"
      >
    </div>
    <p v-if="uploadError" class="mt-1.5 text-sm text-red-600">{{ uploadError }}</p>
  </div>
</template>
