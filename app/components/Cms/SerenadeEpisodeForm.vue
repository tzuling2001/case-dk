<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  categoryOptions: {
    type: Array,
    default: () => [],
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

// 有填連結但不是所選平台能播放的格式；仍可儲存（前台會改成開新分頁），儲存前再確認一次
const urlWarning = computed(() => {
  const { url, platform } = form.value
  if (!url || isPlayable({ url, platform })) return ''
  return platform === 'spotify'
    ? '這不是 Spotify 的分享連結，前台無法直接播放，點擊後會開新分頁到這個網址'
    : '這不是 YouTube 影片連結，前台無法直接播放，點擊後會開新分頁到這個網址'
})

const urlError = ref('')

function onSubmit() {
  if (!isSafeHref(form.value.url)) {
    urlError.value = '連結格式不正確，只允許 http(s) 網址或站內路徑'
    return
  }
  urlError.value = ''
  if (urlWarning.value && !confirm(`${urlWarning.value}。\n\n確定要儲存嗎？`)) return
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
        <select
          :value="form.category_id"
          required
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          @change="patch('category_id', $event.target.value)"
        >
          <option value="" disabled>
            請選擇分類
          </option>
          <option v-for="option in categoryOptions" :key="option.id" :value="option.id">
            {{ option.title }}
          </option>
        </select>
        <span class="block text-xs text-[#a3a3a3]">
          分類標題只是顯示文字，這裡選的是固定的分類 id，分類改標題不會影響這裡的關聯
        </span>
      </label>
    </div>

    <label class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">標題（含 `#集數` 與 `|` 後綴，前台會自動解析集數）</span>
      <input
        :value="form.title"
        required
        maxlength="200"
        class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        placeholder="Ordinary Notes #1 | 도겸X승관 (SEVENTEEN)"
        @input="patch('title', $event.target.value)"
      >
    </label>

    <div class="grid gap-5 sm:grid-cols-[auto_1fr]">
      <div class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">播放平台</span>
        <div class="flex gap-4 pt-2">
          <label class="inline-flex items-center gap-1.5">
            <input
              type="radio"
              name="serenade-platform"
              value="youtube"
              :checked="form.platform === 'youtube'"
              @change="patch('platform', 'youtube')"
            >
            YouTube
          </label>
          <label class="inline-flex items-center gap-1.5">
            <input
              type="radio"
              name="serenade-platform"
              value="spotify"
              :checked="form.platform === 'spotify'"
              @change="patch('platform', 'spotify')"
            >
            Spotify
          </label>
        </div>
      </div>

      <label class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">影片／音樂連結</span>
        <input
          :value="form.url"
          type="url"
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          :placeholder="form.platform === 'spotify'
            ? 'https://open.spotify.com/track/... 或 /album/...、/playlist/...'
            : 'https://www.youtube.com/watch?v=...'"
          @input="patch('url', $event.target.value)"
        >
        <span v-if="form.platform === 'spotify'" class="block text-xs text-[#a3a3a3]">
          直接貼 Spotify 分享連結（點分享 → 複製連結）就好，不用貼嵌入用的 iframe 程式碼
        </span>
        <span v-if="urlError" class="block text-xs text-red-600" role="alert">{{ urlError }}</span>
        <span v-else-if="urlWarning" class="block text-xs text-red-600" role="alert">
          {{ urlWarning }}
        </span>
      </label>
    </div>

    <div class="block space-y-1.5 text-sm">
      <span class="text-[#525252]">封面圖</span>
      <CmsImageUploader
        bucket="serenade"
        :model-value="form.thumb"
        @update:model-value="patch('thumb', $event)"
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
