<script setup>
usePageSeo()

function mapLiveRecap(row) {
  return {
    id: row.id,
    date: String(row.date || '').replace(/-/g, '.'),
    title: row.name,
    original: row.tag || '',
    image: row.cover_img || '',
    url: row.url || '#',
  }
}
</script>

<template>
  <CommonMemoriesSection
    table="live_recaps"
    select="id, name, date, tag, url, cover_img"
    :map-item="mapLiveRecap"
    :title-words="['Live', 'Recap']"
    section-id="live-recap"
  />
</template>
