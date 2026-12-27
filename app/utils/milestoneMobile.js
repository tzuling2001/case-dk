/**
 * 手機版里程碑 List 的篩選與分組（純函式，前後台共用）
 */

/** 手機 List 最多顯示幾筆 */
export const MOBILE_LIST_LIMIT = 15

/** 新到舊；日期相同時維持原本的順序 */
const byDateDesc = (a, b) => String(b.date).localeCompare(String(a.date))

/**
 * 手機 List 要顯示的項目：後台有勾選就用勾選的，一筆都沒勾則用最新的
 *
 * @param {{ date: string, showOnMobile?: boolean }[]} items
 */
export function mobileListItems(items) {
  const sorted = [...items].sort(byDateDesc)
  const picked = sorted.filter((item) => item.showOnMobile)
  return (picked.length ? picked : sorted).slice(0, MOBILE_LIST_LIMIT)
}

/**
 * 依年份分組，維持傳入的順序
 *
 * @returns {{ year: number | string, rows: object[] }[]}
 */
export function groupByYear(items) {
  const yearOf = (item) => item.yearNum ?? item.year ?? '—'
  return [...new Set(items.map(yearOf))].map((year) => ({
    year,
    rows: items.filter((item) => yearOf(item) === year),
  }))
}
