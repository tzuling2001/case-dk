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
        <span class="text-[#525252]">日期（YYYY / YYYY-MM-DD）</span>
        <input
          :value="form.date"
          required
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          placeholder="2026-09-08"
          @input="patch('date', $event.target.value)"
        >
      </label>

      <label class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">分類</span>
        <input
          :value="form.category"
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
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="短述內容"
        @input="patch('description', $event.target.value)"
      />
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">韓文對照（時間軸焦點區塊，可換行）</span>
      <textarea
        :value="form.ko_text"
        rows="2"
        lang="ko"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="비어 있으면 說明會顯示在這裡"
        @input="patch('ko_text', $event.target.value)"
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
    </label>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">封面圖 URL</span>
      <input
        :value="form.cover_img"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="https://... 或 /assets/..."
        @input="patch('cover_img', $event.target.value)"
      >
    </label>

    <div
      v-if="form.cover_img"
      class="overflow-hidden border border-[#d4d4d4] bg-neutral-200"
    >
      <img
        :src="form.cover_img"
        alt=""
        class="aspect-[344/170] w-full max-w-md object-cover"
        referrerpolicy="no-referrer"
      >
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
