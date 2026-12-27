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

const { items, hasMore, loadingMore, loadMore } = await useMemoriesFeed({
  key: 'live-recaps',
  table: 'live_recaps',
  select: 'id, name, date, tag, url, cover_img',
  mapItem: mapLiveRecap,
})

async function onLoadMore({ offset } = {}) {
  await loadMore(offset)
}
</script>

<template>
  <CommonMemoriesSection
    :items="items"
    :title-words="['Live', 'Recap']"
    :has-more="hasMore"
    :loading-more="loadingMore"
    next-to="/covers"
    next-label="Covers"
    section-id="live-recap"
    @load-more="onLoadMore"
  />
</template>
