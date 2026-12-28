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
    urlError.value = '來源連結格式不正確，只允許 http(s) 網址或站內路徑'
    return
  }
  urlError.value = ''
  emit('submit')
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="onSubmit">
    <div class="grid gap-5 sm:grid-cols-2">
      <div class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">日期</span>
        <CmsDatePicker
          :model-value="form.date"
          @update:model-value="patch('date', $event)"
        />
      </div>

      <label class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">分類</span>
        <input
          :value="form.category"
          maxlength="50"
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          placeholder="回歸歌曲"
          @input="patch('category', $event.target.value)"
        >
      </label>
    </div>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">標題</span>
      <input
        :value="form.title"
        required
        maxlength="200"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="Adore U · 17 CARAT"
        @input="patch('title', $event.target.value)"
      >
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">說明</span>
      <textarea
        :value="form.description"
        rows="4"
        maxlength="1000"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="短述內容"
        @input="patch('description', $event.target.value)"
      />
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">來源連結</span>
      <input
        :value="form.url"
        type="url"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="https://"
        @input="patch('url', $event.target.value)"
      >
      <p v-if="urlError" class="text-red-600">{{ urlError }}</p>
    </label>

    <div class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">封面圖</span>
      <CmsImageUploader
        :model-value="form.cover_img"
        @update:model-value="patch('cover_img', $event)"
      />
    </div>

    <label class="block max-w-xs space-y-1.5 text-sm">
      <span class="text-[#525252]">排序（數字越小越前）</span>
      <input
        :value="form.sort_order"
        type="number"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        @input="patch('sort_order', Number($event.target.value) || 0)"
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
