/**
 * 首頁 Hero 捲動動畫：版面計算與每個進度的畫面狀態（純函式）
 * 數值以 Figma frame 1163×756 為基準
 *
 * Phase A shrink：影片從滿版縮成卡片、背景轉白
 * Phase B scroll：卡片列往上捲
 * Phase C expand：最後一張卡片放大成滿版，標題淡出、倒數淡入
 */

import { clamp, easeInOutCubic, lerpRect, segment } from './motion.js'

const FRAME = { width: 1163, height: 756 }
// maxBottom：卡片下緣不超過底部列（Scroll 按鈕頂端）；量不到底部列時才用
const CARD = { width: 542, height: 373, left: 373, top: 189, gap: 28, endTop: 245, maxBottom: 670 }
// gutterRatio：md 以上（平板直拿）改用 57／1163，與 Header、標題、底部列的 4.9% 內距對齊
const MOBILE = { gutter: 24, gutterRatio: 57 / 1163, gap: 16 }
// 卡片與標題之間至少留的距離
const TITLE_GAP = 16

export const HERO_PHASE = {
  shrink: [0, 0.3],
  scroll: [0.3, 0.6],
  expand: [0.6, 0.9],
  chromeOut: [0.6, 0.72],
  countdownIn: [0.78, 0.9],
}

/**
 * 直向畫面（手機、平板直拿）改用堆疊版型：卡片垂直置中，標題拆到卡片上下
 * 橫向畫面（含寬度不到 768 的手機橫拿）一律左右排：標題在中段左右、卡片夾在中間
 * 用 media query 判斷，才會和元件的 Tailwind `landscape:` 一致（正方形在 CSS 算直向）
 */
export const STACKED_LAYOUT_QUERY = '(orientation: portrait)'

/** 對應 Tailwind 的 `md:` */
export const MD_QUERY = '(min-width: 768px)'

/**
 * @typedef {{ top: number, right: number, bottom: number, left: number }} Box 相對於舞台的位置
 * @typedef {{ titleStart: Box, titleEnd: Box, bottomBar: Box }} HeroChrome 量到的標題與底部列
 */

/**
 * 堆疊版型：卡片垂直置中，上緣不碰 `Until the Lilies`、下緣不碰 `Bloom`
 * 手機以 24px、md 以上以 4.9% 為左右內距；畫面太扁時改由標題位置限制高度
 */
const stackedLayout = ({ width, height }, { md, chrome }) => {
  const gutter = md ? width * MOBILE.gutterRatio : MOBILE.gutter
  const fullWidthHeight = ((width - gutter * 2) * CARD.height) / CARD.width
  const maxCardHeight = chrome
    ? 2 * (Math.min(height / 2 - chrome.titleStart.bottom, chrome.titleEnd.top - height / 2) - TITLE_GAP)
    : Infinity
  const cardHeight = Math.max(0, Math.min(fullWidthHeight, maxCardHeight))
  const cardWidth = (cardHeight * CARD.width) / CARD.height
  const top = (height - cardHeight) / 2
  return {
    stage: { width, height },
    card: { left: (width - cardWidth) / 2, top, width: cardWidth, height: cardHeight },
    // 下一張從視窗底部外開始，Phase B 才捲進來，避免蓋住卡片下方的標題與底部文字
    gap: Math.max(MOBILE.gap, height - top - cardHeight),
    endTop: top,
  }
}

/**
 * 左右版型：平常跟寬度縮放，水平中心維持設計稿比例
 * - 畫面太扁（例如 21:9）時限制高度，捲到最後一張時才不會壓到底部列
 * - 畫面太窄（例如手機橫拿 667×375）時限制寬度，卡片夾在兩段標題之間
 */
const sideBySideLayout = ({ width, height }, { chrome }) => {
  const endTop = (CARD.endTop / FRAME.height) * height
  const maxBottom = chrome ? chrome.bottomBar.top : (CARD.maxBottom / FRAME.height) * height
  const between = chrome
    ? { left: chrome.titleStart.right + TITLE_GAP, right: chrome.titleEnd.left - TITLE_GAP }
    : { left: -Infinity, right: Infinity }
  const scale = Math.max(
    0,
    Math.min(
      width / FRAME.width,
      (maxBottom - endTop) / CARD.height,
      (between.right - between.left) / CARD.width,
    ),
  )
  const cardWidth = CARD.width * scale
  const centerX = ((CARD.left + CARD.width / 2) / FRAME.width) * width
  return {
    stage: { width, height },
    card: {
      left: clamp(centerX - cardWidth / 2, between.left, between.right - cardWidth),
      top: (CARD.top / FRAME.height) * height,
      width: cardWidth,
      height: (cardWidth * CARD.height) / CARD.width,
    },
    gap: CARD.gap * scale,
    endTop,
  }
}

/**
 * 依舞台尺寸算出卡片位置
 *
 * @param {{ width: number, height: number }} stage
 * @param {{ stacked: boolean, md: boolean, chrome: HeroChrome | null }} options
 *   stacked／md：是否符合 STACKED_LAYOUT_QUERY／MD_QUERY；chrome：量到的標題與底部列，量不到時為 null
 */
export function heroLayout(stage, options) {
  return options.stacked ? stackedLayout(stage, options) : sideBySideLayout(stage, options)
}

/**
 * @param {number} progress 整個 section 的捲動進度 0～1
 * @param {ReturnType<typeof heroLayout>} layout
 * @param {number} count 卡片數（含第一張影片）
 */
export function heroFrame(progress, layout, count) {
  const shrink = easeInOutCubic(segment(progress, ...HERO_PHASE.shrink))
  const scroll = easeInOutCubic(segment(progress, ...HERO_PHASE.scroll))
  const expand = easeInOutCubic(segment(progress, ...HERO_PHASE.expand))
  const chrome = 1 - segment(progress, ...HERO_PHASE.chromeOut)

  const full = { top: 0, left: 0, ...layout.stage }
  const step = layout.card.height + layout.gap
  const last = count - 1
  const shift = last * step + layout.card.top - layout.endTop

  const cards = Array.from({ length: count }, (_, index) => {
    const resting = { ...layout.card, top: layout.card.top + index * step - shift * scroll }
    const shrunk = index === 0 ? lerpRect(full, resting, shrink) : resting
    return {
      rect: index === last ? lerpRect(shrunk, full, expand) : shrunk,
      // 縮小時影片在最上層；放大時改由最後一張蓋過其他卡片
      zIndex: index === last && expand > 0 ? count + 1 : count - index,
    }
  })

  return {
    cards,
    videoOverlay: 1 - shrink,
    lastOverlay: expand,
    chrome,
    // 文字反白程度：0 白字（暗底）→ 1 黑字（白底）→ 放大成滿版後回到 0
    ink: shrink * (1 - expand),
    dot: shrink * chrome,
    countdown: segment(progress, ...HERO_PHASE.countdownIn),
    videoVisible: expand < 1,
  }
}
