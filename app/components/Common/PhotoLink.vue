<script setup>
/** 照片外框：有外部連結時整塊可點並另開分頁，沒有連結時只是容器 */
const props = defineProps({
  url: { type: String, default: '' },
})

const platform = computed(() => photoPlatform(props.url))
</script>

<template>
  <a
    v-if="url"
    :href="url"
    target="_blank"
    rel="noopener noreferrer"
    draggable="false"
    class="relative transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
  >
    <slot />
    <span class="sr-only">{{ platform ? `在 ${platform} 查看原始貼文` : '查看原始貼文' }}（另開新頁）</span>
  </a>
  <div v-else>
    <slot />
  </div>
</template>
