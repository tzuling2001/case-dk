/**
 * 首頁 Serenade（소야곡）手風琴的資料整理（純函式）
 * 來源是 data.js 的 serenade 位置陣列：[日期, 分組, 標題, 說明, 連結, 縮圖]
 */

/** 標題 `#` 後到 `|` 前的集數，例如 `Ordinary Notes #Bonus Book | 도겸X승관` → `Bonus Book` */
export const episodeNumber = (title) => title.match(/#\s*([^|]+?)\s*(?:\||$)/)?.[1] ?? ''

/** YouTube 的 hqdefault（4:3 有黑邊）換成 16:9 的 hq720 */
export const wideThumb = (url) => url.replace(/\/hqdefault\.jpg$/, '/hq720.jpg')

const toEpisode = ([date, , title, , url, thumb]) => ({
  date,
  title,
  number: episodeNumber(title),
  url,
  thumb: wideThumb(thumb),
})

/**
 * 依 home.json 的分類設定把集數分組；沒有 source 的分類 episodes 為空陣列
 *
 * @param {{ title: string, source?: string }[]} categories
 * @param {Array<Array<string>>} rows data.js 的 serenade
 */
export const serenadeCategories = (categories, rows) =>
  categories.map((category) => ({
    ...category,
    episodes: category.source
      ? rows.filter((row) => row[1] === category.source).map(toEpisode)
      : [],
  }))
