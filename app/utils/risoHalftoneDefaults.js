/**
 * Riso Halftone 預設參數（目前面板數值）
 * 色票：深岩灰藍 → 銀霜冷灰
 * Motion：wave + square；音樂：beat ripple
 */
export const RISO_PARAMS_STORAGE_KEY = 'riso-bg-params-v1'

export const RISO_HALFTONE_DEFAULTS = {
  paper: '#B6BBC0',
  ink1: '#283948',
  ink2: '#74808A',
  secondInk: 1,
  overprint: 1,
  cell: 5,
  dotMax: 0.42,
  angle1: 27,
  angle2: 46,
  shape: 2, // 0 circle, 1 diamond, 2 square, 3 line
  offsetX: -12.5,
  offsetY: -10,
  grain: 0.38,
  mode: 2, // 0 flow, 1 ripple, 2 wave, 3 pulse
  scale: 4.2,
  density: 0.63,
  contrast: 1.5,
  drift: 1.35,
  direction: 186,
  frequency: 12,
  wobble: 1,
  speed: 0.98,
  seed: 2,
  variation: 0.46,
  originX: 0.5,
  originY: 0.7,
  mouseRadius: 175,
  mouseStrength: 0.6,
  audioAmount: 0.55,
  audioStyle: 2, // 0 jitter, 1 breathe, 2 ripple
  kickBass: 0.55,
  kickPrev: 0.4,
  kickGap: 0.24,
}

export function loadRisoParams() {
  if (!import.meta.client) return { ...RISO_HALFTONE_DEFAULTS }
  try {
    const raw = localStorage.getItem(RISO_PARAMS_STORAGE_KEY)
    if (!raw) return { ...RISO_HALFTONE_DEFAULTS }
    const saved = JSON.parse(raw)
    return { ...RISO_HALFTONE_DEFAULTS, ...saved }
  }
  catch {
    return { ...RISO_HALFTONE_DEFAULTS }
  }
}

export function saveRisoParams(params) {
  if (!import.meta.client) return
  const payload = { ...RISO_HALFTONE_DEFAULTS, ...params }
  localStorage.setItem(RISO_PARAMS_STORAGE_KEY, JSON.stringify(payload))
  return payload
}

export function clearSavedRisoParams() {
  if (!import.meta.client) return
  localStorage.removeItem(RISO_PARAMS_STORAGE_KEY)
}
