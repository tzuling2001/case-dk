/**
 * 首頁 Serenade（소야곡）手風琴的資料整理（純函式）
 * 來源是 Supabase 的 serenade_categories（分類，固定 id）與 serenade_episodes（集數，category_id 外鍵）
 */

/** 標題 `#` 後到 `|` 前的集數，例如 `Ordinary Notes #Bonus Book | 도겸X승관` → `Bonus Book` */
export const episodeNumber = (title) => title.match(/#\s*([^|]+?)\s*(?:\||$)/)?.[1] ?? ''

/** YouTube 的 hqdefault（4:3 有黑邊）換成 16:9 的 hq720 */
export const wideThumb = (url) => (url ? url.replace(/\/hqdefault\.jpg$/, '/hq720.jpg') : '')

/** 從 YouTube 網址取出影片 id：watch?v=、youtu.be/、/shorts/、/live/、/embed/；不是 YouTube 網址回傳空字串 */
export const youtubeId = (url) =>
  url?.match(/^https?:\/\/(?:(?:www\.|m\.|music\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/)?.[1] ?? ''

/**
 * 依 episode.platform（後台選定，不是猜網址）組出內嵌播放網址；
 * Spotify 只要是分享連結（track/album/playlist…）就能用，把 open.spotify.com/ 換成 open.spotify.com/embed/ 即可
 */
export const toEmbedSrc = (episode) => {
  if (!episode?.url) return ''

  if (episode.platform === 'spotify') {
    return episode.url.includes('open.spotify.com/embed/')
      ? episode.url
      : episode.url.replace('open.spotify.com/', 'open.spotify.com/embed/')
  }

  const id = youtubeId(episode.url)
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0` : ''
}

/**
 * 從 Spotify 分享連結取出 `spotify:track:xxx` 這種 URI；
 * Spotify Embed IFrame API（createController）要吃 URI，不是分享連結本身
 */
export const spotifyUri = (url) => {
  const match = url?.match(/open\.spotify\.com\/(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/)
  return match ? `spotify:${match[1]}:${match[2]}` : ''
}

/** 連結能不能在頁面內播放；不行的話前台改成開新分頁到原連結 */
export const isPlayable = ({ platform, url }) =>
  Boolean(platform === 'spotify' ? spotifyUri(url) : youtubeId(url))

/** 只允許 http(s) 的外部連結，避免 javascript: 之類的網址被放進 href */
export const externalUrl = (url) => (/^https?:\/\//i.test(url ?? '') ? url : '')

const toEpisode = (row) => ({
  date: row.date,
  title: row.title,
  number: episodeNumber(row.title),
  url: isSafeHref(row.url) ? (row.url || '') : '',
  thumb: isSafeHref(row.thumb) ? wideThumb(row.thumb) : '',
  platform: row.platform || 'youtube',
})

/**
 * 依 serenade_categories 的分類（固定 id）把 serenade_episodes 的集數分組；
 * 分類標題本身只是顯示文字，不具關聯意義，真正的關聯鍵是 category.id ↔ episode.category_id。
 * 只回傳有集數（≥ 1 筆）的分類，沒有集數的分類不應該出現在前台
 *
 * @param {{ id: string, title: string }[]} categories serenade_categories 的資料列
 * @param {Array<{ category_id: string, date: string, title: string, url?: string, thumb?: string, platform?: string }>} rows serenade_episodes 的資料列
 */
export const serenadeCategories = (categories, rows) =>
  categories
    .map(category => ({
      ...category,
      episodes: rows.filter(row => row.category_id === category.id).map(toEpisode),
    }))
    .filter(category => category.episodes.length > 0)
