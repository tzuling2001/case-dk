<script setup>
definePageMeta({ layout: 'cms' })
usePageSeo({ title: 'CMS · 手幅', description: '手幅資料管理', noIndex: true })

const IMAGE_FIELDS = [
  { key: 'front', label: '正面' },
  { key: 'back', label: '背面' },
]
</script>

<template>
  <div class="space-y-6">
    <CmsPhotoHeading />
    <CmsPhotoManager table="slogans" item-label="手幅" :image-fields="IMAGE_FIELDS" />
  </div>
</template>
