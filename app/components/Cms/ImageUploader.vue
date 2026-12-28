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
  /** 長邊上限（px）；有值時上傳前先縮圖並轉 WebP，0 為原檔上傳 */
  maxSize: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['update:modelValue'])

const upload = useImageUpload(() => ({ bucket: props.bucket, maxSize: props.maxSize }))
const uploading = ref(false)
const uploadError = ref('')
const dragOver = ref(false)
const fileInput = ref(null)

async function uploadFile(file) {
  uploading.value = true
  uploadError.value = ''
  const { url, error } = await upload(file)
  uploading.value = false
  uploadError.value = error
  if (url) emit('update:modelValue', url)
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
