<script setup>
import { onMounted } from 'vue'
import { initExperience } from '../scripts/experience.js'
import { initArchive } from '../scripts/app.js'
import SiteEffects from '../components/site/SiteEffects.vue'
import SiteHeader from '../components/site/SiteHeader.vue'
import SiteHero from '../components/site/SiteHero.vue'
import SiteWaiting from '../components/site/SiteWaiting.vue'
import SiteArchive from '../components/site/SiteArchive.vue'
import SiteClosing from '../components/site/SiteClosing.vue'
import SiteFooter from '../components/site/SiteFooter.vue'
import PhotoViewer from '../components/site/PhotoViewer.vue'

onMounted(() => {
  initExperience()
  initArchive()
})
</script>

<template>
  <div class="w-full h-full overflow-hidden">
    <SiteEffects />
    <SiteHeader />
    <main>
      <SiteHero />
      <SiteWaiting />
      <SiteArchive />
      <SiteClosing />
    </main>
    <SiteFooter />
    <PhotoViewer />
  </div>
</template>
