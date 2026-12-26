/**
 * 首頁背景影片：三個固定位置，影片由後台 /cms/videos 上傳，存在 site_settings.home_videos
 * 預設值（封面圖）來自 assets/data/home.json；後台有填的欄位才覆蓋
 */

export const HOME_VIDEO_SETTINGS_KEY = 'home_videos'

export const HOME_VIDEO_SLOTS = [
  { key: 'hero', label: 'Hero 滿版影片', hint: '首頁一進站的滿版背景，之後縮成第一張卡片' },
  { key: 'heroCard', label: 'Hero 最後一張卡片', hint: '捲到最後放大成滿版、顯示退伍倒數的那張' },
  { key: 'serenade', label: '小夜曲背景', hint: '百葉窗關滿後播放；百葉窗用的是這裡的封面圖，請用影片第一格' },
]

export const VIDEO_FIELDS = ['mp4', 'webm', 'poster']

export const emptyVideo = () => ({ mp4: '', webm: '', poster: '' })

/** 只保留 VIDEO_FIELDS，缺的補空字串 */
export const normalizeVideo = (video = {}) =>
  Object.fromEntries(VIDEO_FIELDS.map((field) => [field, typeof video?.[field] === 'string' ? video[field] : '']))

/** 後台設定 → { hero, heroCard, serenade }，每個位置都是完整的 { mp4, webm, poster } */
export const normalizeHomeVideos = (value = {}) =>
  Object.fromEntries(HOME_VIDEO_SLOTS.map(({ key }) => [key, normalizeVideo(value?.[key])]))

/** 後台有填（非空字串）的欄位覆蓋預設值 */
export const resolveVideo = (defaults = {}, override = {}) =>
  Object.fromEntries(
    VIDEO_FIELDS.map((field) => [field, override?.[field] || defaults?.[field] || '']),
  )
