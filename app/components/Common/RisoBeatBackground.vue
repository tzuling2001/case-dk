<script setup>
/**
 * 對齊 Framer「Riso Halftone」實作（從 risoaudioplayer.framer.media bundle 還原）：
 *
 * Pass A — tone 場：Simplex fbm + motion（flow / ripple / wave / pulse）
 * Pass B — print：雙墨旋轉網點（circle/diamond/square/line）+ overprint
 *
 * 音樂（audioStyle=ripple）：kick 推一圈軟環，放大點徑，不是亂扭曲 UV
 * Hover：墨在游標附近聚集（Gaussian），不是軌跡水波
 *
 * 預設色：深岩灰藍 → 銀霜冷灰（paper 最淺 / ink1 最深 / ink2 中段）
 */
import { VERT, TONE_FRAG, PRINT_FRAG } from '~/utils/risoHalftoneShaders'
import { RISO_HALFTONE_DEFAULTS } from '~/utils/risoHalftoneDefaults'

const props = defineProps({
  audioEl: { type: Object, default: null },
  params: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['levels'])

const defaults = RISO_HALFTONE_DEFAULTS

function p(key) {
  const v = props.params?.[key]
  return v === undefined || v === null || v === '' ? defaults[key] : v
}

const canvasRef = ref(null)
const internalAudioRef = ref(null)
const playing = ref(false)
const levels = reactive({ bass: 0, mid: 0, high: 0, kick: false })

let audioCtx = null
let analyser = null
let sourceNode = null
let freqData = null
let rafId = 0
let boundAudio = null
let startMs = 0
let lastNow = 0

let bassSmooth = 0
let prevPulse = 0
let lastBeatSec = -1
let swell = 0
let jitterX = 0
let jitterY = 0
let jitterVx = 0
let jitterVy = 0

const rings = [
  { age: 99, amp: 0 },
  { age: 99, amp: 0 },
  { age: 99, amp: 0 },
  { age: 99, amp: 0 },
]

const mouse = { x: -1e4, y: -1e4, on: 0, target: 0 }

let gl = null
let toneProg = null
let printProg = null
let quadBuf = null
let toneFbo = null
let toneTex = null
let toneW = 0
let toneH = 0
let toneUni = {}
let printUni = {}

function hexToRgb(hex) {
  const h = String(hex).replace('#', '')
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h
  const n = Number.parseInt(full, 16)
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]
}

function compile(type, src) {
  const sh = gl.createShader(type)
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(sh))
    gl.deleteShader(sh)
    return null
  }
  return sh
}

function link(vsSrc, fsSrc) {
  const vs = compile(gl.VERTEX_SHADER, vsSrc)
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(prog))
    return null
  }
  return prog
}

function uni(prog, names) {
  const out = {}
  for (const n of names) out[n] = gl.getUniformLocation(prog, n)
  return out
}

function ensureToneTarget(cssW, cssH, dpr) {
  // 原站 tone 解析上限約 1024；standard quality 係數 1.5
  const maxSide = 1024
  const tw = Math.max(1, Math.min(maxSide, Math.floor(cssW * Math.min(dpr, 1.5) * 0.55)))
  const th = Math.max(1, Math.min(maxSide, Math.floor(cssH * Math.min(dpr, 1.5) * 0.55)))
  if (toneTex && toneW === tw && toneH === th) return

  if (toneTex) gl.deleteTexture(toneTex)
  if (toneFbo) gl.deleteFramebuffer(toneFbo)

  toneW = tw
  toneH = th
  toneTex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, toneTex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  toneFbo = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, toneFbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, toneTex, 0)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
}

function initGl() {
  const canvas = canvasRef.value
  if (!canvas) return false
  // 若工具曾先拿過 context，attrs 不同會回 null；退回既有 context
  gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false })
    || canvas.getContext('webgl')
    || canvas.getContext('experimental-webgl')
  if (!gl) return false

  toneProg = link(VERT, TONE_FRAG)
  printProg = link(VERT, PRINT_FRAG)
  if (!toneProg || !printProg) {
    console.warn('[RisoBeatBackground] shader link failed')
    return false
  }

  quadBuf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1, 1, -1, -1, 1,
    -1, 1, 1, -1, 1, 1,
  ]), gl.STATIC_DRAW)

  toneUni = uni(toneProg, [
    'uRes', 'uToneRes', 'uTime', 'uScale', 'uDensity', 'uContrast', 'uDrift', 'uDir',
    'uMode', 'uFreq', 'uWobble', 'uOrigin', 'uSeed', 'uLayer2', 'uVariation',
  ])
  printUni = uni(printProg, [
    'uTone', 'uRes', 'uDpr', 'uPaper', 'uInk1', 'uInk2', 'uCell', 'uAngle1', 'uAngle2',
    'uShape', 'uDotMax', 'uLayer2', 'uOverprint', 'uOffset2', 'uGrain',
    'uMouse', 'uMouseR', 'uMouseS', 'uSwell', 'uRingAge', 'uRingAmp', 'uOrigin', 'uJitter',
  ])

  const bindPos = (prog) => {
    gl.useProgram(prog)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  }
  bindPos(toneProg)
  bindPos(printProg)
  return true
}

function getAudio() {
  return props.audioEl || internalAudioRef.value
}

function ensureGraph(audio) {
  if (!audio) return false
  if (audioCtx && boundAudio === audio && analyser) return true
  if (boundAudio && boundAudio !== audio) teardownGraph()

  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!audioCtx || audioCtx.state === 'closed') audioCtx = new Ctx()

  analyser = audioCtx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.72
  freqData = new Uint8Array(analyser.frequencyBinCount)
  sourceNode = audioCtx.createMediaElementSource(audio)
  sourceNode.connect(analyser)
  analyser.connect(audioCtx.destination)
  boundAudio = audio
  return true
}

function teardownGraph() {
  try { sourceNode?.disconnect() }
  catch { /* noop */ }
  sourceNode = null
  analyser = null
  freqData = null
  if (audioCtx) {
    audioCtx.close().catch(() => {})
    audioCtx = null
  }
  boundAudio = null
}

function bandAvg(data, from, to) {
  let sum = 0
  const end = Math.min(to, data.length)
  const start = Math.max(0, from)
  if (end <= start) return 0
  for (let i = start; i < end; i++) sum += data[i]
  return sum / (end - start) / 255
}

function dirFromDeg(deg) {
  const r = (Number(deg) * Math.PI) / 180
  return [Math.cos(r), Math.sin(r)]
}

function sampleAudio(dt) {
  let bass = 0
  let mid = 0
  let high = 0
  if (analyser && freqData) {
    analyser.getByteFrequencyData(freqData)
    bass = bandAvg(freqData, 0, 6)
    mid = bandAvg(freqData, 6, 24)
    high = bandAvg(freqData, 24, 64)
  }
  bassSmooth += (bass - bassSmooth) * 0.35

  const tSec = (performance.now() - startMs) / 1000
  let beatStrength = 0
  // 原站 onset：bass 衝過門檻 + 先前偏低 + 間隔
  if (
    bass > Number(p('kickBass'))
    && prevPulse < Number(p('kickPrev'))
    && tSec - lastBeatSec > Number(p('kickGap'))
  ) {
    lastBeatSec = tSec
    beatStrength = Math.min(1, bass)
  }
  prevPulse = bass

  const amount = Number(p('audioAmount'))
  const style = Number(p('audioStyle')) // 0 jitter, 1 breathe, 2 ripple

  if (beatStrength > 0) {
    if (style < 0.5) {
      const mag = (2 + amount * 14) * beatStrength
      const ang = Math.random() * Math.PI * 2
      jitterX = Math.cos(ang) * mag
      jitterY = Math.sin(ang) * mag
      jitterVx = 0
      jitterVy = 0
    }
    else if (style < 1.5) {
      swell = Math.max(swell, beatStrength * amount)
    }
    else {
      rings.shift()
      rings.push({ age: 0, amp: (0.55 + 0.45 * beatStrength) * amount })
    }
  }

  swell *= Math.exp(-dt / 0.28)
  // jitter 彈回
  jitterVx += -jitterX * 18 * dt
  jitterVy += -jitterY * 18 * dt
  jitterVx *= Math.exp(-dt / 0.08)
  jitterVy *= Math.exp(-dt / 0.08)
  jitterX += jitterVx * dt
  jitterY += jitterVy * dt

  for (const r of rings) {
    if (r.amp > 0) r.age += dt
  }

  levels.bass = bassSmooth
  levels.mid = mid
  levels.high = high
  levels.kick = beatStrength > 0 || rings.some(r => r.amp > 0 && r.age < 0.35)
  emit('levels', { ...levels, swell, beatStrength })
  return { bass: bassSmooth, mid, high, level: bassSmooth * 0.6 + mid * 0.4 }
}

function pointerToDevice(event) {
  const canvas = canvasRef.value
  if (!canvas || !gl) return null
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  return {
    x: (event.clientX - rect.left) * dpr,
    y: (rect.bottom - event.clientY) * dpr, // bottom-left origin
  }
}

function onPointerMove(event) {
  const pt = pointerToDevice(event)
  if (!pt) return
  mouse.x = pt.x
  mouse.y = pt.y
  mouse.target = 1
}

function onPointerDown(event) {
  if (event.target?.closest?.('[data-riso-ui]')) return
  onPointerMove(event)
  mouse.target = 1
}

function onPointerLeave() {
  mouse.target = 0
}

function paint(now) {
  if (!gl || !toneProg || !printProg) return
  const canvas = canvasRef.value
  if (!canvas) return

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const cssW = Math.max(1, canvas.clientWidth)
  const cssH = Math.max(1, canvas.clientHeight)
  const bufW = Math.floor(cssW * dpr)
  const bufH = Math.floor(cssH * dpr)
  if (canvas.width !== bufW || canvas.height !== bufH) {
    canvas.width = bufW
    canvas.height = bufH
  }

  const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016
  lastNow = now
  const audio = sampleAudio(dt)
  mouse.on += (mouse.target - mouse.on) * Math.min(1, dt * 8)

  const time = ((now - startMs) / 1000) * Number(p('speed'))
  const layer2 = Number(p('secondInk')) > 0.5 ? 1 : 0
  const [dx, dy] = dirFromDeg(p('direction'))
  ensureToneTarget(cssW, cssH, dpr)

  // ---- tone pass ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, toneFbo)
  gl.viewport(0, 0, toneW, toneH)
  gl.useProgram(toneProg)
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
  const tonePos = gl.getAttribLocation(toneProg, 'aPos')
  gl.enableVertexAttribArray(tonePos)
  gl.vertexAttribPointer(tonePos, 2, gl.FLOAT, false, 0, 0)

  gl.uniform2f(toneUni.uRes, bufW, bufH)
  gl.uniform2f(toneUni.uToneRes, toneW, toneH)
  gl.uniform1f(toneUni.uTime, time)
  gl.uniform1f(toneUni.uScale, Number(p('scale')))
  gl.uniform1f(toneUni.uDensity, Number(p('density')))
  gl.uniform1f(toneUni.uContrast, Number(p('contrast')))
  gl.uniform1f(toneUni.uDrift, Number(p('drift')) + audio.level * 0.35)
  gl.uniform2f(toneUni.uDir, dx, dy)
  gl.uniform1f(toneUni.uMode, Number(p('mode')))
  gl.uniform1f(toneUni.uFreq, Number(p('frequency')))
  gl.uniform1f(toneUni.uWobble, Number(p('wobble')))
  gl.uniform2f(toneUni.uOrigin, Number(p('originX')), Number(p('originY')))
  gl.uniform1f(toneUni.uSeed, Number(p('seed')))
  gl.uniform1f(toneUni.uLayer2, layer2)
  gl.uniform1f(toneUni.uVariation, Number(p('variation')))
  gl.drawArrays(gl.TRIANGLES, 0, 6)

  // ---- print pass ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.viewport(0, 0, bufW, bufH)
  gl.useProgram(printProg)
  const printPos = gl.getAttribLocation(printProg, 'aPos')
  gl.enableVertexAttribArray(printPos)
  gl.vertexAttribPointer(printPos, 2, gl.FLOAT, false, 0, 0)

  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, toneTex)
  gl.uniform1i(printUni.uTone, 0)
  gl.uniform2f(printUni.uRes, bufW, bufH)
  gl.uniform1f(printUni.uDpr, dpr)
  gl.uniform3fv(printUni.uPaper, hexToRgb(p('paper')))
  gl.uniform3fv(printUni.uInk1, hexToRgb(p('ink1')))
  gl.uniform3fv(printUni.uInk2, hexToRgb(p('ink2')))
  gl.uniform1f(printUni.uCell, Number(p('cell')))
  gl.uniform1f(printUni.uAngle1, (Number(p('angle1')) * Math.PI) / 180)
  gl.uniform1f(printUni.uAngle2, (Number(p('angle2')) * Math.PI) / 180)
  gl.uniform1f(printUni.uShape, Number(p('shape')))
  gl.uniform1f(printUni.uDotMax, Number(p('dotMax')))
  gl.uniform1f(printUni.uLayer2, layer2)
  gl.uniform1f(printUni.uOverprint, Number(p('overprint')))
  gl.uniform2f(printUni.uOffset2, Number(p('offsetX')), Number(p('offsetY')))
  gl.uniform1f(printUni.uGrain, Number(p('grain')))
  gl.uniform2f(printUni.uMouse, mouse.x, mouse.y)
  gl.uniform1f(printUni.uMouseR, Number(p('mouseRadius')))
  gl.uniform1f(printUni.uMouseS, mouse.on * Number(p('mouseStrength')))
  gl.uniform1f(printUni.uSwell, swell * 0.55)
  gl.uniform4f(printUni.uRingAge, rings[0].age, rings[1].age, rings[2].age, rings[3].age)
  gl.uniform4f(printUni.uRingAmp, rings[0].amp, rings[1].amp, rings[2].amp, rings[3].amp)
  gl.uniform2f(printUni.uOrigin, Number(p('originX')), Number(p('originY')))
  gl.uniform2f(printUni.uJitter, jitterX, jitterY)
  gl.drawArrays(gl.TRIANGLES, 0, 6)
}

function loop(now) {
  paint(now || performance.now())
  rafId = requestAnimationFrame(loop)
}

async function play() {
  const audio = getAudio()
  if (!audio?.src) return
  ensureGraph(audio)
  if (audioCtx?.state === 'suspended') await audioCtx.resume()
  await audio.play()
  playing.value = true
}

function pause() {
  getAudio()?.pause()
  playing.value = false
}

async function toggle() {
  if (playing.value) pause()
  else await play()
}

function setSrc(url) {
  const audio = getAudio()
  if (!audio) return Promise.resolve()
  pause()
  audio.crossOrigin = 'anonymous'
  audio.src = url
  audio.load()
  return new Promise((resolve, reject) => {
    const onReady = () => {
      audio.removeEventListener('error', onError)
      resolve()
    }
    const onError = () => {
      audio.removeEventListener('canplay', onReady)
      reject(new Error('audio load failed'))
    }
    audio.addEventListener('canplay', onReady, { once: true })
    audio.addEventListener('error', onError, { once: true })
  })
}

function onPlay() { playing.value = true }
function onPause() { playing.value = false }

onMounted(() => {
  startMs = performance.now()
  nextTick(() => {
    if (!initGl()) console.warn('[RisoBeatBackground] WebGL unavailable')
    const audio = getAudio()
    audio?.addEventListener('play', onPlay)
    audio?.addEventListener('pause', onPause)
    audio?.addEventListener('ended', onPause)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    document.addEventListener('mouseleave', onPointerLeave)
    rafId = requestAnimationFrame(loop)
  })
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('mouseleave', onPointerLeave)
  const audio = getAudio()
  audio?.removeEventListener('play', onPlay)
  audio?.removeEventListener('pause', onPause)
  audio?.removeEventListener('ended', onPause)
  pause()
  teardownGraph()
  if (gl) {
    if (toneTex) gl.deleteTexture(toneTex)
    if (toneFbo) gl.deleteFramebuffer(toneFbo)
    if (toneProg) gl.deleteProgram(toneProg)
    if (printProg) gl.deleteProgram(printProg)
    if (quadBuf) gl.deleteBuffer(quadBuf)
  }
  gl = null
})

defineExpose({
  play,
  pause,
  toggle,
  setSrc,
  playing,
  levels,
  internalAudioRef,
  defaults,
})
</script>

<template>
  <div class="absolute inset-0 overflow-hidden" aria-hidden="true">
    <canvas ref="canvasRef" class="block size-full" />
    <audio
      v-if="!audioEl"
      ref="internalAudioRef"
      class="hidden"
      preload="auto"
      crossorigin="anonymous"
      loop
    />
  </div>
</template>
