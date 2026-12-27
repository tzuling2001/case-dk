/**
 * 解析里程碑的 date 欄位（"YYYY-MM-DD" 或 "YYYY"），回傳統一格式。
 * time 給 TimeLine 排序/定位用，year/day/yearNum 給 UI 顯示用。
 */
export function parseMilestoneDate(date) {
  const raw = String(date || '')

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-')
    return { time: Date.parse(raw), year: y, day: `${m}.${d}`, yearNum: Number(y) }
  }

  if (/^\d{4}$/.test(raw)) {
    return { time: Date.parse(`${raw}-06-30`), year: raw, day: '', yearNum: Number(raw) }
  }

  return { time: Number.NaN, year: '', day: '', yearNum: null }
}

const DEFAULT_COVER = '/assets/project-riso.webp'

/**
 * 里程碑的封面路徑：沒有封面用預設圖；資料庫裡既有的 project-riso.png（7.7MB）改用壓縮版
 * 回傳的站內路徑要再經過 withBase
 */
export function milestoneCover(coverImg) {
  return !coverImg || coverImg === '/assets/project-riso.png' ? DEFAULT_COVER : coverImg
}

/** 解析里程碑的 title 欄位（"Brand · 中文名"），回傳 brand 與中文說明。 */
export function parseMilestoneTitle(title) {
  const parts = String(title || '').split(' · ').map(s => s.trim()).filter(Boolean)
  return {
    brand: parts[0] || title || '',
    zh: parts.slice(1).join(' · '),
  }
}
