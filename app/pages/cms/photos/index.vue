<script setup>
definePageMeta({ layout: 'cms' })
usePageSeo({ title: 'CMS · 照片牆', description: '照片牆資料管理', noIndex: true })

const IMAGE_FIELDS = [{ key: 'image', label: '照片' }]
</script>

<template>
  <div class="space-y-6">
    <CmsPhotoHeading />
    <CmsPhotoManager table="photos" item-label="照片" :image-fields="IMAGE_FIELDS" multiple />
  </div>
</template>
