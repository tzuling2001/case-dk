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

function onSubmit() {
  emit('submit')
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="onSubmit">
    <div class="grid gap-5 sm:grid-cols-2">
      <label class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">日期（YYYY-MM-DD）</span>
        <input
          :value="form.date"
          required
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          placeholder="2025-12-14"
          @input="patch('date', $event.target.value)"
        >
      </label>

      <label class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">YouTube Video ID</span>
        <input
          :value="form.video_id"
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          placeholder="04GSqsX0S50"
          @input="patch('video_id', $event.target.value)"
        >
      </label>
    </div>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">標題</span>
      <input
        :value="form.title"
        required
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="Die With A Smile"
        @input="patch('title', $event.target.value)"
      >
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">原唱</span>
      <input
        :value="form.original"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="Lady Gaga & Bruno Mars"
        @input="patch('original', $event.target.value)"
      >
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">影片連結（留空則依 Video ID 產生）</span>
      <input
        :value="form.url"
        type="url"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="https://www.youtube.com/watch?v=..."
        @input="patch('url', $event.target.value)"
      >
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">縮圖 URL（留空則依 Video ID 產生）</span>
      <input
        :value="form.thumb"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="https://... 或 /assets/..."
        @input="patch('thumb', $event.target.value)"
      >
    </label>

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
