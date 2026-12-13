<script setup>
import SerenadeEpisodeCard from './SerenadeEpisodeCard.vue'

function fakeCover(id) {
  return `https://picsum.photos/seed/${id}/1280/720`
}

const seriesList = [
  {
    id: 'ordinary-notes',
    title: 'Ordinary Notes',
    episodes: [
      { id: 'on-1', code: '#1', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('on-1') },
      { id: 'on-2', code: '#2', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('on-2') },
      { id: 'on-3', code: '#3', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('on-3') },
      { id: 'on-4', code: '#4', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('on-4') },
      { id: 'on-5', code: '#5', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('on-5') },
      { id: 'on-6', code: '#6', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('on-6') },
      { id: 'on-7', code: '#7', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('on-7') },
    ],
  },
  {
    id: 'music-videos',
    title: 'Music Videos',
    episodes: [
      { id: 'mv-1', code: '#1', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('mv-1') },
      { id: 'mv-2', code: '#2', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('mv-2') },
      { id: 'mv-3', code: '#3', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('mv-3') },
    ],
  },
  {
    id: 'on-stage-behind',
    title: 'ON STAGE Behind',
    episodes: [
      { id: 'osb-1', code: '#1', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('osb-1') },
      { id: 'osb-2', code: '#2', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('osb-2') },
      { id: 'osb-3', code: '#3', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('osb-3') },
    ],
  },
  {
    id: 'villains-bboodo',
    title: 'Villains BBOODO',
    episodes: [
      { id: 'vb-1', code: '#1', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('vb-1') },
      { id: 'vb-2', code: '#2', youtubeId: 'dQw4w9WgXcQ', cover: fakeCover('vb-2') },
    ],
  },
]

const selectedEpisodeIds = ref(
  Object.fromEntries(seriesList.map(series => [series.id, ''])),
)

function selectEpisode(seriesId, episodeId) {
  selectedEpisodeIds.value[seriesId] = episodeId
}

const HEADER_OFFSET = 72
const TITLE_HEIGHT = 120
const SERIES_PEEK = 120

function getEpisodeTop(index) {
  return HEADER_OFFSET + TITLE_HEIGHT + index * SERIES_PEEK
}

</script>

<template>
  <div class="relative z-10 w-full px-10 md:px-16 text-white">
    <!-- 標題與卡片必須同一 containing block，底部 spacer 撐高後才不會整疊被推走 -->
    <h2
      class="sticky top-[120px] z-20 flex items-center text-[72px]"
    >
      도겸X승관 1st Mini Album '소야곡'
    </h2>
    <div class="relative w-full">
      <div
        v-for="(series, i) in seriesList"
        :key="series.id"
        class="sticky"
        :style="{ top: `${getEpisodeTop(i)}px`, zIndex: i + 1 }"
      >
        <SerenadeEpisodeCard
          :series="series"
          :current-episode-id="selectedEpisodeIds[series.id]"
          @select="episodeId => selectEpisode(series.id, episodeId)"
        />
      </div>

      <div class="h-[50vh]" aria-hidden="true" />
    </div>
  </div>
</template>
