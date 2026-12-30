<script setup>
const props = defineProps({
  series: {
    type: Object,
    required: true,
  },
  currentEpisodeId: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['select'])

const { $gsap: gsap } = useNuxtApp()

const listRef = ref(null)
const previewClip = ref(null)
let revealId = 0

const hoveredEpisodeId = ref('')
const coverFaded = ref(false)

const playingEpisode = computed(
  () => props.series.episodes.find(ep => ep.id === props.currentEpisodeId) || null,
)

function coverSrc(episode) {
  if (!episode) return ''
  if (episode.cover) return episode.cover
  return `https://i.ytimg.com/vi/${episode.youtubeId}/hqdefault.jpg`
}

const baseSrc = ref(coverSrc(props.series.episodes[0]))
const nextSrc = ref('')

const showCovers = computed(() => {
  if (!coverFaded.value) return true
  return Boolean(hoveredEpisodeId.value && hoveredEpisodeId.value !== props.currentEpisodeId)
})

function embedSrc(id) {
  return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0`
}

function revealIncoming(src) {
  if (!src || (nextSrc.value || baseSrc.value) === src) return

  const el = previewClip.value
  const token = ++revealId
  if (!el || !gsap) {
    baseSrc.value = src
    return
  }

  gsap.killTweensOf(el)
  if (nextSrc.value && nextSrc.value !== src) baseSrc.value = nextSrc.value
  nextSrc.value = src

  nextTick(() => {
    if (token !== revealId) return
    gsap.fromTo(
      el,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.45,
        ease: 'power2.out',
        onComplete: () => {
          if (token !== revealId) return
          baseSrc.value = src
          nextSrc.value = ''
          gsap.set(el, { clipPath: 'inset(0% 0% 100% 0%)' })
        },
      },
    )
  })
}

function onItemEnter(episode) {
  hoveredEpisodeId.value = episode.id
  revealIncoming(coverSrc(episode))
}

function onListLeave(event) {
  if (event?.relatedTarget && listRef.value?.contains(event.relatedTarget)) return
  hoveredEpisodeId.value = ''
}

function onItemClick(episode) {
  coverFaded.value = false
  emit('select', episode.id)
}

watch(
  () => props.currentEpisodeId,
  () => {
    coverFaded.value = false
  },
)

onUnmounted(() => {
  revealId += 1
  if (previewClip.value && gsap) gsap.killTweensOf(previewClip.value)
})
</script>

<template>
  <article class="grid w-full grid-cols-1 items-start gap-6 backdrop-blur-md md:grid-cols-12 p-10 rounded-lg">
    <div class="md:col-span-6">
      <div class="flex h-[65px] items-center justify-between border-b border-white/60">
        <h5 class="flex text-[36px] gap-3">
          <p>{{ series.title }}</p>
          <p>{{ series.episodes[0]?.code }}</p>
        </h5>
      </div>

      <ul
        ref="listRef"
        class="mt-4 flex flex-col gap-2"
        @pointerleave="onListLeave"
        @focusout="onListLeave"
      >
        <li v-for="ep in series.episodes" :key="ep.id">
          <button
            type="button"
            class="group text-[24px] flex items-center gap-3 touch:opacity-60"
            :class="ep.id === currentEpisodeId ? 'underline' : 'opacity-70 hover:opacity-100'"
            :aria-current="ep.id === currentEpisodeId ? 'true' : undefined"
            @pointerenter="onItemEnter(ep)"
            @focus="onItemEnter(ep)"
            @click="onItemClick(ep)"
          >
            <p>{{ series.title }}</p>
            <p>{{ ep.code }}</p>
          </button>
        </li>
      </ul>
    </div>

    <div class="flex justify-end md:col-span-6 md:pt-2">
      <div class="relative aspect-video w-full max-w-md overflow-hidden bg-black/50 shadow-2xl">
        <iframe
          v-if="playingEpisode"
          :key="currentEpisodeId"
          :src="embedSrc(playingEpisode.youtubeId)"
          :title="`${series.title} ${playingEpisode.code}`"
          class="absolute inset-0 size-full border-0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
          @load="coverFaded = true"
        />

        <div
          class="absolute inset-0 z-10 overflow-hidden transition-opacity duration-500"
          :class="showCovers ? 'opacity-100' : 'pointer-events-none opacity-0'"
          aria-hidden="true"
        >
          <img
            v-if="baseSrc"
            :src="baseSrc"
            alt=""
            class="absolute inset-0 size-full object-cover"
          >
          <div
            ref="previewClip"
            class="absolute inset-0 size-full overflow-hidden [clip-path:inset(0%_0%_100%_0%)]"
          >
            <img
              v-if="nextSrc"
              :src="nextSrc"
              alt=""
              class="absolute inset-0 size-full object-cover"
            >
          </div>
        </div>
      </div>
    </div>
  </article>
</template>
