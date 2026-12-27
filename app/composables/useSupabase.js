import { createClient } from '@supabase/supabase-js'

let browserClient = null

/**
 * 必須在 setup / plugin / middleware 同步階段呼叫，
 * 不要放到 onMounted 或任意 await 之後。
 *
 * 瀏覽器端固定回傳同一個 client 實例（singleton）：
 * 每次呼叫都 new 一個新的 GoTrueClient，會各自獨立觸發 token 自動換新，
 * 彼此用同一把 localStorage 鑰匙互搶，容易被 Supabase 判定為 refresh token
 * 重用攻擊而整個撤銷 session，造成無預警被登出。
 * 伺服器端（SSR）沒有 localStorage、也不需要維持登入狀態，每次建立新的即可。
 */
export function useSupabase() {
  const config = useRuntimeConfig()
  const url = config.public.supabaseUrl
  const key = config.public.supabaseAnonKey

  if (!url || !key) {
    throw new Error('缺少 Supabase 設定（NUXT_PUBLIC_SUPABASE_URL／NUXT_PUBLIC_SUPABASE_ANON_KEY），請確認環境變數。')
  }

  if (import.meta.server) {
    return createClient(url, key)
  }

  if (!browserClient) {
    browserClient = createClient(url, key)
  }
  return browserClient
}
