<script setup>
/** 照片格：沒有圖片時顯示灰色佔位方塊；比例由父層的 class 決定 */
defineProps({
  image: { type: String, default: '' },
  alt: { type: String, default: '' },
})

const { app } = useRuntimeConfig()
</script>

<template>
  <div class="overflow-hidden bg-bgc">
    <img
      v-if="image"
      :src="withBase(app.baseURL, image)"
      :alt="alt"
      class="size-full object-cover"
      loading="lazy"
      decoding="async"
      draggable="false"
    >
  </div>
</template>
