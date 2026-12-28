<script setup>
/** 照片／手幅共用表單；圖片欄位由 imageFields 決定（照片 1 張、手幅正反面 2 張） */
const props = defineProps({
  modelValue: { type: Object, required: true },
  /** [{ key, label }] */
  imageFields: { type: Array, required: true },
  submitLabel: { type: String, default: '儲存' },
  pending: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'submit'])

const error = ref('')

function patch(key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function validate() {
  const missing = props.imageFields.filter(({ key }) => !props.modelValue[key])
  if (missing.length) return `請先上傳${missing.map(({ label }) => label).join('、')}`
  if (props.modelValue.url && !/^https?:\/\//i.test(props.modelValue.url)) return '連結請填完整網址，以 https:// 開頭'
  return ''
}

function onSubmit() {
  error.value = validate()
  if (!error.value) emit('submit')
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="onSubmit">
    <div v-for="field in imageFields" :key="field.key" class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">{{ field.label }}</span>
      <CmsImageUploader
        bucket="photos"
        :max-size="1600"
        :model-value="modelValue[field.key]"
        @update:model-value="patch(field.key, $event)"
      />
    </div>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">替代文字（alt）</span>
      <input
        :value="modelValue.alt"
        maxlength="200"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="例如：DK 在演唱會後台比愛心"
        @input="patch('alt', $event.target.value)"
      >
      <span class="block text-xs text-[#737373]">描述照片內容，給看不到圖片的訪客與搜尋引擎使用</span>
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">外部連結（選填）</span>
      <input
        :value="modelValue.url"
        type="url"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="https://weverse.io/... 或 https://www.instagram.com/p/..."
        @input="patch('url', $event.target.value.trim())"
      >
      <span class="block text-xs text-[#737373]">Weverse 或 Instagram 的原始貼文，前台點圖會另開分頁；沒填就不能點</span>
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">排序</span>
      <input
        :value="modelValue.sort_order"
        type="number"
        class="w-32 border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        @input="patch('sort_order', Number($event.target.value) || 0)"
      >
      <span class="block text-xs text-[#737373]">數字越小越前面</span>
    </label>

    <p v-if="error" class="text-sm text-red-600" role="alert">{{ error }}</p>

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
