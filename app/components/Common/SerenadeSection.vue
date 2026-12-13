<script setup>
import BenefitsSection from './BenefitsSection.vue'
import SerenadeEpisodeCard from './SerenadeEpisodeCard.vue'

const seriesList = [
  {
    id: 'ordinary-notes',
    title: 'Ordinary Notes',
    episodes: [
      { id: 'on-1', code: '#1', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'on-2', code: '#2', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'on-3', code: '#3', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'on-4', code: '#4', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'on-5', code: '#5', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'on-6', code: '#6', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'on-7', code: '#7', youtubeId: 'dQw4w9WgXcQ' },
    ],
  },
  {
    id: 'music-videos',
    title: 'Music Videos',
    episodes: [
      { id: 'mv-1', code: '#1', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'mv-2', code: '#2', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'mv-3', code: '#3', youtubeId: 'dQw4w9WgXcQ' },
    ],
  },
  {
    id: 'on-stage-behind',
    title: 'ON STAGE Behind',
    episodes: [
      { id: 'osb-1', code: '#1', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'osb-2', code: '#2', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'osb-3', code: '#3', youtubeId: 'dQw4w9WgXcQ' },
    ],
  },
  {
    id: 'villains-bboodo',
    title: 'Villains BBOODO',
    episodes: [
      { id: 'vb-1', code: '#1', youtubeId: 'dQw4w9WgXcQ' },
      { id: 'vb-2', code: '#2', youtubeId: 'dQw4w9WgXcQ' },
    ],
  },
]

// 每個分類各自記錄目前選中的集數 id
const selectedEpisodeIds = ref(
  Object.fromEntries(seriesList.map(series => [series.id, series.episodes[0].id])),
)

function selectEpisode(seriesId, episodeId) {
  selectedEpisodeIds.value[seriesId] = episodeId
}

// h2 sticky top(72px) + 自身高度 + 下方留白，算出第一張卡片該黏住的位置
const cardsBaseTop = 132
</script>

<template>
  <div class="relative z-10 flex w-full flex-col px-10 pb-24 pt-20 text-white md:px-14 md:pt-24">
    <h2 class="sticky top-[72px] z-20 mb-8 text-xl font-light tracking-wide text-white/95 md:text-2xl">
      도겸X승관 1st Mini Album '소야곡'
    </h2>

    <BenefitsSection :items="seriesList" :base-top="cardsBaseTop">
      <template #default="{ item: series }">
        <SerenadeEpisodeCard
          :series="series"
          :current-episode-id="selectedEpisodeIds[series.id]"
          @select="episodeId => selectEpisode(series.id, episodeId)"
        />
      </template>
    </BenefitsSection>
  </div>
</template>
