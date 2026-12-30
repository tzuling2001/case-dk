<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  submitLabel: {
    type: String,
    default: '儲存',
  },
  pending: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'submit'])

const form = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

function patch(key, value) {
  form.value = { ...form.value, [key]: value }
}

const urlError = ref('')

function onSubmit() {
  if (!isSafeHref(form.value.url)) {
    urlError.value = '影片連結格式不正確，只允許 http(s) 網址或站內路徑'
    return
  }
  urlError.value = ''
  emit('submit')
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="onSubmit">
    <div class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">日期</span>
      <CmsDatePicker
        :model-value="form.date"
        @update:model-value="patch('date', $event)"
      />
    </div>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">名稱</span>
      <input
        :value="form.title"
        required
        maxlength="200"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="Die With A Smile"
        @input="patch('title', $event.target.value)"
      >
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">Tag</span>
      <input
        :value="form.original"
        maxlength="200"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="Lady Gaga & Bruno Mars"
        @input="patch('original', $event.target.value)"
      >
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">影片連結</span>
      <input
        :value="form.url"
        type="url"
        required
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="https://www.youtube.com/watch?v=..."
        @input="patch('url', $event.target.value)"
      >
      <p v-if="urlError" class="text-red-600">{{ urlError }}</p>
    </label>

    <div class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">封面圖</span>
      <CmsImageUploader bucket="inside-seventeen" :model-value="form.thumb" @update:model-value="patch('thumb', $event)" />
    </div>

    <div class="flex flex-wrap items-center gap-3 pt-2">
      <button
        type="submit"
        class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white transition-opacity disabled:opacity-50"
        :disabled="pending"
      >
        {{ pending ? '儲存中…' : submitLabel }}
      </button>
      <slot name="actions" />
    </div>
  </form>
</template>
