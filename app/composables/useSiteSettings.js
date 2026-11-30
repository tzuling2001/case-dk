/**
 * 讀取 site_settings 表（後台 /cms/shared、/cms/milestones/content 編輯）。
 * 回傳 settings：{ [key]: jsonValue }，尚未載入或缺少該 key 時為空物件。
 * 前台不放預設文案，內容一律以資料庫為準。
 */
export function useSiteSettings() {
  const supabase = useSupabase()

  const { data, pending, error, refresh } = useAsyncData(
    'site-settings',
    async () => {
      const { data, error } = await supabase
        .from('site_settings')
        .select('key, value')
      if (error) throw error
      return Object.fromEntries((data || []).map(row => [row.key, row.value]))
    },
    { default: () => ({}) },
  )

  return { settings: data, pending, error, refresh }
}
