<script setup>
/** 後台「照片」三個分頁共用的標題與分頁列 */
const TABS = [
  { to: '/cms/photos', label: '照片牆' },
  { to: '/cms/photos/slogans', label: '手幅' },
  { to: '/cms/photos/stack', label: '入口堆疊' },
]
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-serif text-3xl tracking-tight">照片</h1>
      <p class="mt-1 text-sm text-[#525252]">
        前台 /photos 的照片。儲存後要到 GitHub Actions 重新執行部署，前台才會更新。
      </p>
    </div>
    <CmsSubTabs :tabs="TABS" />
  </div>
</template>
