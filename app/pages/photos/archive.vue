<script setup>
/** Photo Archive：照片牆。設計稿：Figma「給TZ」25:667（每列 10 張，97×123） */
usePageSeo({ title: 'Photo Archive' })

const photos = placeholderPhotos()
</script>

<template>
  <CommonPhotosFrame title="Photo Archive" scroll-button>
    <ul class="grid grid-cols-3 gap-x-0.5 gap-y-3 px-8 md:grid-cols-6 md:gap-y-6 md:pl-[calc(4.9vw+20px)] md:pr-[8.6vw] lg:grid-cols-10">
      <li v-for="photo in photos" :key="photo.id">
        <CommonPhotoTile class="aspect-[97/123]" :image="photo.image" :alt="photo.alt" />
      </li>
    </ul>
  </CommonPhotosFrame>
</template>
