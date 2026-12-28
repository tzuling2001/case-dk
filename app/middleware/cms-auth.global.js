// 不需登入就能開的後台頁
const PUBLIC_PATHS = ['/cms/login', '/cms/reset-password']

export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.path.startsWith('/cms')) return
  // GitHub Pages 會在網址結尾補斜線，比對前先去掉
  if (PUBLIC_PATHS.includes(to.path.replace(/\/+$/, ''))) return

  // 登入狀態只存在瀏覽器的 localStorage，SSR 階段一定看不到，
  // 在伺服器端檢查會誤判成「沒登入」而導致整頁重新整理就被登出，
  // 所以只在瀏覽器端（client-side navigation／hydration 後）做這個檢查。
  if (import.meta.server) return

  const supabase = useSupabase()
  const { data } = await supabase.auth.getSession()

  if (!data.session) {
    return navigateTo('/cms/login')
  }
})
