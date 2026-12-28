/**
 * Photos 頁面的資料整理（純函式）；資料來自 Supabase 的 photos／slogans 與 site_settings.photos_stack
 */

/** 入口堆疊照片在 site_settings 的 key 與張數上限 */
export const PHOTO_STACK_KEY = 'photos_stack'
export const PHOTO_STACK_LIMIT = 10

const PLATFORMS = [
  { domain: 'weverse.io', label: 'Weverse' },
  { domain: 'instagram.com', label: 'Instagram' },
]

/** 由外部連結的網域判斷平台名稱；認不出來回傳空字串 */
export function photoPlatform(url) {
  try {
    const { hostname } = new URL(url)
    return PLATFORMS.find(({ domain }) => hostname === domain || hostname.endsWith(`.${domain}`))?.label ?? ''
  } catch {
    return ''
  }
}

const safeUrl = (value) => (value && isSafeHref(value) ? value : '')

/** @returns {{ id: string, image: string, alt: string, url: string }} */
export const toPhoto = (row) => ({
  id: row.id,
  image: safeUrl(row.image),
  alt: row.alt || '',
  url: safeUrl(row.url),
})

/** @returns {{ id: string, front: string, back: string, alt: string, url: string }} */
export const toSlogan = (row) => ({
  id: row.id,
  front: safeUrl(row.front),
  back: safeUrl(row.back),
  alt: row.alt || '',
  url: safeUrl(row.url),
})

/** site_settings.photos_stack（{ images: string[] }）→ 有效的圖片網址，最多 PHOTO_STACK_LIMIT 張 */
export const photoStackImages = (value) =>
  (Array.isArray(value?.images) ? value.images : [])
    .filter((image) => typeof image === 'string' && safeUrl(image))
    .slice(0, PHOTO_STACK_LIMIT)

/** 加上顯示用的編號：第 1 筆為 001 */
export const withNumber = (items) =>
  items.map((item, index) => ({ ...item, number: String(index + 1).padStart(3, '0') }))

/** 分成上下兩排，單數時上排多一個 */
export const splitRows = (items) => {
  const middle = Math.ceil(items.length / 2)
  return [items.slice(0, middle), items.slice(middle)].filter((row) => row.length)
}
