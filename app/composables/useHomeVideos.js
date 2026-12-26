import homeData from '../assets/data/home.json'

/**
 * 首頁三支背景影片：home.json 的預設封面 ＋ 後台 site_settings.home_videos 的設定
 * 回傳 { hero, heroCard, serenade }，每個都是 { mp4, webm, poster }；沒有 mp4 時元件只顯示封面
 */
export function useHomeVideos() {
  const { settings } = useSiteSettings()

  const defaults = {
    hero: homeData.hero.video,
    heroCard: homeData.hero.cards.find((card) => card.slot === 'heroCard'),
    serenade: homeData.serenade.video,
  }

  return computed(() => {
    const saved = normalizeHomeVideos(settings.value?.[HOME_VIDEO_SETTINGS_KEY])
    return Object.fromEntries(
      Object.entries(defaults).map(([key, value]) => [key, resolveVideo(value, saved[key])]),
    )
  })
}
