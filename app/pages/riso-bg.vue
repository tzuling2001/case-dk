<script setup>
/**
 * 實驗頁：Riso 雙墨背景隨音樂變化
 * 路徑 /riso-bg — 含參數調整面板
 */
import {
  RISO_HALFTONE_DEFAULTS,
  loadRisoParams,
  saveRisoParams,
  clearSavedRisoParams,
} from '~/utils/risoHalftoneDefaults'

definePageMeta({ layout: 'blank' })

usePageSeo({
  title: 'Riso Beat Background',
  description: 'Beat-reactive risograph background demo',
})

/** 《소야곡》EP + 相關曲：Spotify 官方 30s preview（可餵 Web Audio） */
const PLAYLIST = [
  {
    id: '6pPy2mkcDeVu7SJaOGnCUv',
    title: 'Rockstar (DK Solo)',
    preview: 'https://p.scdn.co/mp3-preview/602c52ecff4c0abae0efbf2fe81a5d31a9148f05',
  },
  {
    id: '7KOijaSUhe0dyiKNZLsl8X',
    title: 'Blue',
    preview: 'https://p.scdn.co/mp3-preview/2b275de4eec85c6d99c69f6e9b82ee14f8651263',
  },
  {
    id: '0heGUlCMT03UZmVRxABlX3',
    title: 'Guilty Pleasure',
    preview: 'https://p.scdn.co/mp3-preview/1abedc0f5cac34ca387e27e5068ecb541fd7fe35',
  },
  {
    id: '1RwOJEuRRHBHlvbD9S7C1N',
    title: 'Silence',
    preview: 'https://p.scdn.co/mp3-preview/95e896a62042a39fae62accedb012b221dd27e1c',
  },
  {
    id: '21nI1v1Fps5ARtJvaRqaC8',
    title: 'Dream Serenade (SEUNGKWAN Solo)',
    preview: 'https://p.scdn.co/mp3-preview/4c82a9e6a98b9c8a290ed3579a6509ce18d8ea9d',
  },
  {
    id: '1jstmwO12KospQ2e5tPXre',
    title: 'Prelude of love',
    preview: 'https://p.scdn.co/mp3-preview/7cba1157d48ec0a1de93f4f84140339b20a3a8d8',
  },
  {
    id: '6Qz7Fg8192Poj0yfb8A4JE',
    title: 'Stay With Me (Inst.)',
    preview: 'https://p.scdn.co/mp3-preview/3943b740f91546c65b41b051e3a7081d0e3aabea',
  },
]

const currentTrack = ref(PLAYLIST[0])
const customLabel = ref('')
const trackLabel = computed(
  () => customLabel.value || `${currentTrack.value.title} · Spotify 30s preview`,
)
const spotifyUrl = computed(
  () => `https://open.spotify.com/track/${currentTrack.value.id}`,
)

/** 內建預設（目前面板數值）；若有 localStorage 會覆寫 */
const builtInDefaults = RISO_HALFTONE_DEFAULTS
const activeDefaults = reactive({ ...builtInDefaults })
const params = reactive({ ...builtInDefaults })
const panelOpen = ref(true)
const savedNotice = ref('')

const PARAM_GROUPS = [
  {
    title: '顏色 / 網點',
    fields: [
      { key: 'paper', label: '紙色（銀霜冷灰）', type: 'color' },
      { key: 'ink1', label: 'Ink 1（深岩灰藍）', type: 'color' },
      { key: 'ink2', label: 'Ink 2（冷調板岩灰）', type: 'color' },
      { key: 'cell', label: 'Cell size', type: 'range', min: 3, max: 28, step: 1 },
      { key: 'dotMax', label: 'Dot size', type: 'range', min: 0.15, max: 0.9, step: 0.01 },
      { key: 'shape', label: 'Shape 0○ 1◇ 2□ 3│', type: 'range', min: 0, max: 3, step: 1 },
      { key: 'grain', label: 'Grain', type: 'range', min: 0, max: 1, step: 0.01 },
      { key: 'overprint', label: 'Overprint', type: 'range', min: 0, max: 1, step: 1 },
      { key: 'secondInk', label: 'Second ink', type: 'range', min: 0, max: 1, step: 1 },
    ],
  },
  {
    title: 'Motion（tone 場）',
    fields: [
      { key: 'mode', label: 'Mode 0flow 1ripple 2wave 3pulse', type: 'range', min: 0, max: 3, step: 1 },
      { key: 'frequency', label: 'Frequency', type: 'range', min: 1, max: 20, step: 0.1 },
      { key: 'wobble', label: 'Wobble', type: 'range', min: 0, max: 1.5, step: 0.01 },
      { key: 'drift', label: 'Drift', type: 'range', min: 0, max: 3, step: 0.05 },
      { key: 'speed', label: 'Speed', type: 'range', min: 0, max: 2, step: 0.01 },
      { key: 'scale', label: 'Scale', type: 'range', min: 0.5, max: 8, step: 0.1 },
      { key: 'density', label: 'Density', type: 'range', min: 0, max: 1, step: 0.01 },
      { key: 'contrast', label: 'Contrast', type: 'range', min: 0.2, max: 3, step: 0.05 },
      { key: 'direction', label: 'Direction°', type: 'range', min: 0, max: 360, step: 1 },
    ],
  },
  {
    title: '音樂 / Hover',
    fields: [
      { key: 'audioStyle', label: 'Style 0jitter 1breathe 2ripple', type: 'range', min: 0, max: 2, step: 1 },
      { key: 'audioAmount', label: 'Audio amount', type: 'range', min: 0, max: 1.5, step: 0.01 },
      { key: 'kickBass', label: 'Kick bass 門檻', type: 'range', min: 0.2, max: 0.9, step: 0.01 },
      { key: 'kickGap', label: 'Kick 間隔(s)', type: 'range', min: 0.08, max: 0.6, step: 0.01 },
      { key: 'mouseRadius', label: 'Mouse radius', type: 'range', min: 40, max: 320, step: 1 },
      { key: 'mouseStrength', label: 'Mouse strength', type: 'range', min: 0, max: 1.5, step: 0.01 },
      { key: 'originX', label: 'Ripple origin X', type: 'range', min: 0, max: 1, step: 0.01 },
      { key: 'originY', label: 'Ripple origin Y', type: 'range', min: 0, max: 1, step: 0.01 },
    ],
  },
]

const bgRef = ref(null)
const fileInputRef = ref(null)
const objectUrl = ref('')
const isPlaying = ref(false)
const needsGesture = ref(false)
const levels = reactive({ bass: 0, mid: 0, high: 0, kick: false })

function onLevels(next) {
  levels.bass = next.bass
  levels.mid = next.mid
  levels.high = next.high
  levels.kick = next.kick
}

function formatValue(field, value) {
  if (field.type === 'color') return value
  const n = Number(value)
  if (Number.isInteger(field.step) || field.step >= 1) return String(Math.round(n))
  return n.toFixed(2)
}

function resetParams() {
  Object.assign(params, activeDefaults)
}

function saveAsDefault() {
  const saved = saveRisoParams(params)
  Object.assign(activeDefaults, saved)
  savedNotice.value = '已存成預設'
  window.setTimeout(() => {
    savedNotice.value = ''
  }, 1600)
}

function restoreBuiltInDefaults() {
  clearSavedRisoParams()
  Object.assign(activeDefaults, builtInDefaults)
  Object.assign(params, builtInDefaults)
  savedNotice.value = '已還原內建預設'
  window.setTimeout(() => {
    savedNotice.value = ''
  }, 1600)
}

function revokeObjectUrl() {
  if (objectUrl.value) {
    URL.revokeObjectURL(objectUrl.value)
    objectUrl.value = ''
  }
}

async function loadAndTryPlay(src) {
  try {
    await bgRef.value?.setSrc(src)
    await bgRef.value?.play()
    isPlaying.value = true
    needsGesture.value = false
  }
  catch {
    isPlaying.value = false
    needsGesture.value = true
  }
}

async function playTrack(track) {
  currentTrack.value = track
  customLabel.value = ''
  revokeObjectUrl()
  await loadAndTryPlay(track.preview)
}

async function playRandomTrack() {
  const pool = PLAYLIST.filter(t => t.id !== currentTrack.value.id)
  const next = pool[Math.floor(Math.random() * pool.length)] || PLAYLIST[0]
  await playTrack(next)
}

function onPickFile(event) {
  const file = event.target.files?.[0]
  if (!file) return
  revokeObjectUrl()
  objectUrl.value = URL.createObjectURL(file)
  customLabel.value = file.name
  loadAndTryPlay(objectUrl.value)
  event.target.value = ''
}

function openFilePicker() {
  fileInputRef.value?.click()
}

async function togglePlay() {
  if (!bgRef.value) return
  if (isPlaying.value) {
    bgRef.value.pause()
    isPlaying.value = false
    return
  }
  try {
    await bgRef.value.play()
    isPlaying.value = true
    needsGesture.value = false
  }
  catch {
    needsGesture.value = true
  }
}

onMounted(() => {
  const loaded = loadRisoParams()
  Object.assign(activeDefaults, loaded)
  Object.assign(params, loaded)
  nextTick(() => playTrack(PLAYLIST[0]))
})

onBeforeUnmount(() => {
  revokeObjectUrl()
})
</script>

<template>
  <div class="relative min-h-screen overflow-hidden" :style="{ background: params.paper }">
    <CommonRisoBeatBackground ref="bgRef" :params="params" @levels="onLevels" />

    <!-- 參數面板 -->
    <aside class="pointer-events-none absolute right-0 top-0 z-20 flex max-h-screen flex-col p-3 md:p-4">
      <div
        data-riso-ui
        class="pointer-events-auto flex max-h-[calc(100vh-1.5rem)] w-[min(100vw-1.5rem,320px)] flex-col overflow-hidden rounded-2xl border border-[#0078BF]/20 text-[12px] text-[#00324f] shadow-lg"
        style="background: color-mix(in srgb, #F5EEE3 92%, transparent)"
      >
        <div class="flex flex-col gap-1.5 border-b border-[#0078BF]/15 px-3 py-2">
          <div class="flex items-center justify-between gap-2">
            <p class="font-medium tracking-wide">參數</p>
            <button
              type="button"
              class="rounded-full border border-[#0078BF]/30 px-2 py-0.5 text-[11px] text-[#0078BF]"
              @click="panelOpen = !panelOpen"
            >
              {{ panelOpen ? '收合' : '展開' }}
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              class="rounded-full bg-[#283948] px-2 py-0.5 text-[11px] text-[#B6BBC0]"
              @click="saveAsDefault"
            >
              存成預設
            </button>
            <button
              type="button"
              class="rounded-full border border-[#0078BF]/30 px-2 py-0.5 text-[11px] text-[#0078BF]"
              @click="resetParams"
            >
              Reset
            </button>
            <button
              type="button"
              class="rounded-full border border-[#0078BF]/30 px-2 py-0.5 text-[11px] text-[#0078BF]"
              @click="restoreBuiltInDefaults"
            >
              內建
            </button>
            <span v-if="savedNotice" class="text-[11px] text-[#283948]/70">{{ savedNotice }}</span>
          </div>
        </div>

        <div v-show="panelOpen" class="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-3">
          <section v-for="group in PARAM_GROUPS" :key="group.title">
            <h3 class="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0078BF]/70">
              {{ group.title }}
            </h3>
            <ul class="space-y-2.5">
              <li v-for="field in group.fields" :key="field.key" class="grid gap-1">
                <div class="flex items-center justify-between gap-2">
                  <label :for="`param-${field.key}`" class="text-[#00324f]/80">{{ field.label }}</label>
                  <span class="tabular-nums text-[#0078BF]">{{ formatValue(field, params[field.key]) }}</span>
                </div>
                <input
                  v-if="field.type === 'color'"
                  :id="`param-${field.key}`"
                  v-model="params[field.key]"
                  type="color"
                  class="h-8 w-full cursor-pointer rounded border border-[#0078BF]/20 bg-transparent"
                >
                <input
                  v-else
                  :id="`param-${field.key}`"
                  v-model.number="params[field.key]"
                  type="range"
                  :min="field.min"
                  :max="field.max"
                  :step="field.step"
                  class="w-full accent-[#FF48B0]"
                >
              </li>
            </ul>
          </section>
        </div>
      </div>
    </aside>

    <!-- 播放控制 -->
    <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center p-6">
      <div
        data-riso-ui
        class="pointer-events-auto flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-sm"
        style="background: color-mix(in srgb, #F5EEE3 88%, transparent); mix-blend-mode: multiply"
      >
        <button
          type="button"
          class="rounded-full bg-[#FF48B0] px-4 py-2 font-medium text-[#00324f]"
          style="mix-blend-mode: multiply"
          @click="togglePlay"
        >
          {{ isPlaying ? 'Pause' : (needsGesture ? 'Click to play' : 'Play') }}
        </button>

        <button
          type="button"
          class="rounded-full border border-[#0078BF]/40 px-4 py-2 text-[#0078BF]"
          style="mix-blend-mode: multiply"
          @click="playRandomTrack"
        >
          隨機換歌
        </button>

        <button
          type="button"
          class="rounded-full border border-[#0078BF]/40 px-4 py-2 text-[#0078BF]"
          style="mix-blend-mode: multiply"
          @click="openFilePicker"
        >
          上傳整首
        </button>

        <a
          :href="spotifyUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="rounded-full border border-[#0078BF]/40 px-4 py-2 text-[#0078BF]"
          style="mix-blend-mode: multiply"
        >
          開 Spotify
        </a>

        <input
          ref="fileInputRef"
          type="file"
          accept="audio/*"
          class="hidden"
          @change="onPickFile"
        >

        <p class="max-w-[28vw] truncate text-[#0078BF]/80" style="mix-blend-mode: multiply">
          {{ trackLabel }}
        </p>

        <div class="ml-2 flex items-end gap-1" aria-hidden="true">
          <span
            class="w-1.5 rounded-sm bg-[#0078BF]"
            :style="{ height: `${8 + levels.bass * 28}px`, mixBlendMode: 'multiply' }"
          />
          <span
            class="w-1.5 rounded-sm bg-[#0078BF]"
            :style="{ height: `${8 + levels.mid * 28}px`, mixBlendMode: 'multiply' }"
          />
          <span
            class="w-1.5 rounded-sm bg-[#FF48B0]"
            :style="{
              height: `${8 + levels.high * 28}px`,
              mixBlendMode: 'multiply',
              opacity: levels.kick ? 1 : 0.7,
            }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
