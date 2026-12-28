<script setup>
/** Photo Archive：照片牆，資料由後台 /cms/photos 管理。設計稿：Figma「給TZ」25:667（每列 10 張，97×123） */
usePageSeo({ title: 'Photo Archive' })

const list = ref(null)
const sentinel = ref(null)

const { items: photos, hasMore, loadingMore, loadMore } = await useMemoriesFeed({
  key: 'photos',
  table: 'photos',
  select: 'id, image, alt, url',
  mapItem: toPhoto,
  // 10／6／3 欄都能整除，每批載入後不會缺角
  pageSize: 30,
  order: [{ column: 'sort_order' }, { column: 'created_at' }, { column: 'id' }],
})

useInfiniteScroll(sentinel, async () => {
  const before = photos.value.length
  await loadMore()
  return photos.value.length > before
})
// 以排為單位進場：每排幾張由 CSS 決定，所以用 offsetTop 判斷同一排
useStaggerReveal(list, () => photos.value, { groupOf: (el) => el.offsetTop })
</script>

<template>
  <CommonPhotosFrame title="Photo Archive" scroll-button>
    <template v-if="photos.length">
      <ul ref="list" class="grid grid-cols-3 gap-x-0.5 gap-y-3 px-8 md:grid-cols-6 md:gap-y-6 md:pl-[calc(4.9vw+20px)] md:pr-[8.6vw] lg:grid-cols-10">
        <li v-for="photo in photos" :key="photo.id" data-reveal class="photo">
          <CommonPhotoLink :url="photo.url" class="block">
            <CommonPhotoTile class="aspect-[97/123]" :image="photo.image" :alt="photo.alt" />
          </CommonPhotoLink>
        </li>
      </ul>
      <div v-show="hasMore" ref="sentinel" class="h-px" aria-hidden="true" />
      <p class="sr-only" role="status">{{ loadingMore ? '載入更多照片中' : '' }}</p>
    </template>
    <CommonPhotosEmpty v-else />
  </CommonPhotosFrame>
</template>

<style scoped>
/* 只在有 JS、且沒有要求減少動態效果時才先隱藏，其他情況照片直接顯示 */
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  .photo {
    opacity: 0;
    transform: translateY(15%);
    transition:
      opacity 0.8s ease-out var(--reveal-delay, 0s),
      transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) var(--reveal-delay, 0s);
  }

  .photo.is-in {
    opacity: 1;
    transform: none;
  }
}
</style>
