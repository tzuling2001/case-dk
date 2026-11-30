<script setup>
import lilySrc from '../../assets/image/memories/lily.png'
import chevronSrc from '../../assets/image/memories/scroll-chevron.svg'

const { $gsap: gsap, $ScrollTrigger: ScrollTrigger } = useNuxtApp()

const STARTS = [1, 0.75, 0.55]

const supabase = useSupabase()
const { settings } = useSiteSettings()
const copy = computed(() => settings.value.memories || {})

const { data: covers } = useAsyncData(
  'covers',
  async () => {
    const { data, error } = await supabase
      .from('covers')
      .select('id, date, title, original, video_id, thumb, url')
      .order('date', { ascending: false })
    if (error) throw error
    return data || []
  },
  { default: () => [] },
)

const items = computed(() => covers.value.map(c => ({
  id: c.id,
  date: String(c.date || '').replace(/-/g, '.'),
  title: c.title,
  original: String(c.original || '').split('·')[0].trim(),
  image: c.thumb || (c.video_id ? `https://i.ytimg.com/vi/${c.video_id}/hqdefault.jpg` : ''),
  url: c.url || (c.video_id ? `https://www.youtube.com/watch?v=${c.video_id}` : '#'),
})))

const section = ref(null)
const lineEls = []

function setLine(el, i) {
  if (el) lineEls[i] = el
}

function onScrollClick(e) {
  e.preventDefault()
  window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' })
}

let triggers = []

onMounted(async () => {
  await nextTick()
  const el = section.value
  if (!el) return

  lineEls.forEach((line, i) => {
    const tween = gsap.fromTo(
      line,
      {
        scaleY: () => (STARTS[i] * window.innerHeight) / el.offsetHeight,
        transformOrigin: 'top',
      },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    )
    triggers.push(tween.scrollTrigger)
  })
})

onBeforeUnmount(() => {
  triggers.forEach((t) => t?.kill())
  triggers = []
})
</script>

<template>
  <section
    id="home"
    ref="section"
    class="relative min-h-screen bg-white font-helvetica text-black"
  >
    <div
      class="pointer-events-none absolute inset-0 mix-blend-darken opacity-50"
      aria-hidden="true"
      style="background-image: url('/assets/paper-grain.svg'); background-size: 180px 180px"
    />

    <div
      class="pointer-events-none absolute left-0 top-0 h-80 w-52 opacity-[0.19]"
      aria-hidden="true"
    >
      <img
        :src="lilySrc"
        alt=""
        class="size-full object-cover object-bottom opacity-[0.43]"
        draggable="false"
      >
    </div>

    <div class="relative z-10 mx-auto pb-28 pt-28">
      <!-- 跟 grid 同寬，對齊欄縫 -->
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <span
          v-for="i in 3"
          :key="i"
          :ref="(el) => setLine(el, i - 1)"
          class="absolute top-0 h-full w-px -translate-x-1/2 origin-top bg-black"
          :style="{ left: `${(i / 4) * 100}%` }"
        />
      </div>

      <div class="relative grid grid-cols-4">
        <h1 class="col-span-4 mb-10 grid grid-cols-4 text-[clamp(32px,4vw,48px)] font-normal leading-none">
          <span class="px-4">{{ copy.title }}</span>
          <span></span>
          <span class="px-4">{{ copy.of }}</span>
          <span class="px-4">{{ copy.name }}</span>
        </h1>

        <article
          v-for="item in items"
          :key="item.id"
          class="min-w-0 px-4 pb-12"
        >
          <p class="mb-1.5 text-xs leading-none">{{ item.date }}</p>
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="block aspect-[264/147] overflow-hidden bg-neutral-200 transition-opacity hover:opacity-80"
          >
            <img
              :src="item.image"
              :alt="item.title"
              class="size-full object-cover"
              loading="lazy"
              referrerpolicy="no-referrer"
              draggable="false"
            >
          </a>
          <div class="mt-1.5 flex justify-between gap-2 text-[11px] font-thin leading-none">
            <span class="min-w-0 truncate">{{ item.title }}</span>
            <span class="shrink-0 text-right">{{ item.original }}</span>
          </div>
        </article>
      </div>
    </div>

    <div class="pointer-events-none fixed inset-x-0 bottom-0 z-30">
      <div class="relative mx-auto flex h-[90px] items-end justify-between px-6 pb-10">
        <p class="text-sm font-light">{{ copy.footer_left }}</p>
        <a
          href="#home"
          class="pointer-events-auto absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center transition-opacity hover:opacity-60"
          @click="onScrollClick"
        >
          <span class="inline-flex h-8 w-[107px] items-center justify-center rounded-full border border-black bg-white text-[20px] font-light">
            {{ copy.scroll }}
          </span>
          <span class="mt-2 block w-[15px]" aria-hidden="true">
            <img :src="chevronSrc" alt="" class="block h-auto w-full" draggable="false">
          </span>
        </a>
        <p class="text-sm font-light">{{ copy.footer_right }}</p>
      </div>
    </div>
  </section>
</template>
