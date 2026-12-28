<script setup>
/** Slogan Project：手幅正反面，資料由後台 /cms/photos/slogans 管理。設計稿：Figma「給TZ」25:724 */
usePageSeo({ title: 'Slogan Project' })

const slogans = await usePhotoRows('slogans', 'id, front, back, alt, url', toSlogan)
/** 橫列超出畫面的寬度，也是畫面固定期間要捲動的距離 */
const distance = ref(0)
</script>

<template>
  <CommonPhotosFrame title="Slogan Project" :pin="slogans.length > 0" :pin-distance="distance">
    <template #default="{ progress }">
      <CommonSloganRows v-if="slogans.length" v-model:distance="distance" :items="slogans" :progress="progress" />
      <CommonPhotosEmpty v-else />
    </template>
  </CommonPhotosFrame>
</template>
