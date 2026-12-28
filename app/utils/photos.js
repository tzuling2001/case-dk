/**
 * Photos 頁面的資料（純函式）
 * 目前是佔位資料；欄位與之後的 Supabase 資料表 photos／slogans 相同，換資料來源時元件不必改
 */

const range = (count) => Array.from({ length: count }, (_, index) => index)

/** @returns {{ id: string, image: string, alt: string }[]} image 為空字串時顯示灰色佔位方塊 */
export const placeholderPhotos = (count = 30) =>
  range(count).map((index) => ({ id: `photo-${index}`, image: '', alt: '' }))

/** @returns {{ id: string, front: string, back: string, alt: string }[]} front／back 為手幅正反面 */
export const placeholderSlogans = (count = 10) =>
  range(count).map((index) => ({ id: `slogan-${index}`, front: '', back: '', alt: '' }))

/** 加上顯示用的編號：第 1 筆為 001 */
export const withNumber = (items) =>
  items.map((item, index) => ({ ...item, number: String(index + 1).padStart(3, '0') }))

/** 分成上下兩排，單數時上排多一個 */
export const splitRows = (items) => {
  const middle = Math.ceil(items.length / 2)
  return [items.slice(0, middle), items.slice(middle)].filter((row) => row.length)
}
