/**
 * 捲動動畫用的純函式：數值換算、緩動、矩形插值
 */

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/** 把 progress 在 [start, end] 區間內的位置換算成 0～1 */
export const segment = (progress, start, end) => clamp((progress - start) / (end - start))

export const lerp = (from, to, t) => from + (to - from) * t

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export const lerpRect = (from, to, t) => ({
  top: lerp(from.top, to.top, t),
  left: lerp(from.left, to.left, t),
  width: lerp(from.width, to.width, t),
  height: lerp(from.height, to.height, t),
})

/** 淡入淡出；完全透明時一併隱藏，避免還能被點擊或聚焦 */
export const fadeStyle = (opacity) => ({
  opacity,
  visibility: opacity > 0 ? 'visible' : 'hidden',
})

/** 矩形轉成 style；位移用 transform，避免改動 top／left */
export const rectStyle = ({ top, left, width, height }) => ({
  transform: `translate3d(${left}px, ${top}px, 0)`,
  width: `${width}px`,
  height: `${height}px`,
})
