<script setup>
const props = defineProps({
  series: {
    type: Object,
    required: true,
  },
  currentEpisodeId: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['select'])

const currentEpisode = computed(
  () => props.series.episodes.find(ep => ep.id === props.currentEpisodeId) || props.series.episodes[0],
)

const otherEpisodes = computed(
  () => props.series.episodes.filter(ep => ep.id !== currentEpisode.value.id),
)
</script>

<template>
  <article class="grid w-full grid-cols-1 items-start gap-6 backdrop-blur-md md:grid-cols-12 px-10 pb-10 rounded-lg">
    <div class="md:col-span-6">
      <div data-offset-title class="flex items-center justify-between border-b border-white/60 pb-2.5">
        <div class="flex items-baseline gap-3">
          <h5 class="text-4xl font-light tracking-wide text-white">
            {{ series.title }}
          </h5>
          <span class="text-xs font-light tracking-wider text-white/75 md:text-sm">
            {{ currentEpisode.code }}
          </span>
        </div>
        <span class="text-[10px] text-white/80">▼</span>
      </div>

      <ul class="mt-4 flex flex-col gap-2">
        <li v-for="ep in otherEpisodes" :key="ep.id">
          <button
            type="button"
            class="group flex items-center gap-8 text-left text-xs font-light tracking-wide text-white/75 transition-colors hover:text-white md:text-sm"
            @click="emit('select', ep.id)"
          >
            <span>{{ series.title }}</span>
            <span class="text-white/60 transition-colors group-hover:text-white">
              {{ ep.code }}
            </span>
          </button>
        </li>
      </ul>
    </div>

    <div class="flex justify-end md:col-span-6 md:pt-2">
      <div class="relative aspect-video w-full max-w-md overflow-hidden bg-black/50 shadow-2xl">
        <iframe
          :src="`https://www.youtube.com/embed/${currentEpisode.youtubeId}`"
          :title="`${series.title} ${currentEpisode.code}`"
          class="size-full border-0"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        />
      </div>
    </div>
  </article>
</template>
