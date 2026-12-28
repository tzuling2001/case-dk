<script setup>
/** Slogan Project：手幅正反面。設計稿：Figma「給TZ」25:724 */
usePageSeo({ title: 'Slogan Project' })

const slogans = placeholderSlogans()
</script>

<template>
  <CommonPhotosFrame title="Slogan Project">
    <CommonSloganRows :items="slogans" />
  </CommonPhotosFrame>
</template>
