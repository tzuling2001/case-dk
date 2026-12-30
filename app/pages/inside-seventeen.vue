<script setup>
usePageSeo()

const { settings } = useSiteSettings()
const titleWords = computed(() =>
  String(settings.value.inside_seventeen?.title || '').trim().split(/\s+/).filter(Boolean).slice(0, 4),
)

function mapInsideSeventeen(row) {
  return {
    id: row.id,
    date: String(row.date || '').replace(/-/g, '.'),
    title: row.title,
    original: String(row.original || '').split('·')[0].trim(),
    image: row.thumb || (row.video_id ? `https://i.ytimg.com/vi/${row.video_id}/hqdefault.jpg` : ''),
    url: row.url || (row.video_id ? `https://www.youtube.com/watch?v=${row.video_id}` : '#'),
  }
}

const { items, hasMore, loadingMore, loadMore } = await useMemoriesFeed({
  key: 'inside-seventeen',
  table: 'inside_seventeen',
  select: 'id, date, title, original, video_id, thumb, url',
  mapItem: mapInsideSeventeen,
})

async function onLoadMore({ offset } = {}) {
  await loadMore(offset)
}
</script>

<template>
  <CommonMemoriesSection
    :items="items"
    :title-words="titleWords"
    :has-more="hasMore"
    :loading-more="loadingMore"
    next-to="/"
    next-label="Home"
    section-id="inside-seventeen"
    @load-more="onLoadMore"
  />
</template>
