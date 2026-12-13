<script setup>
// 全站 SEO 預設；各頁再用 usePageSeo({ title, description }) 覆寫
usePageSeo()
</script>

<template>
  <div class="selection:bg-black selection:text-white">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
