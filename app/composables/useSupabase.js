import { createClient } from '@supabase/supabase-js'

/** 本機 Supabase demo；正式環境靠 runtimeConfig / env 覆寫 */
const LOCAL_URL = 'http://127.0.0.1:54321'
const LOCAL_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

/**
 * 必須在 setup / plugin / middleware 同步階段呼叫，
 * 不要放到 onMounted 或任意 await 之後。
 */
export function useSupabase() {
  const config = useRuntimeConfig()
  const url = config.public.supabaseUrl || LOCAL_URL
  const key = config.public.supabaseAnonKey || LOCAL_ANON_KEY
  return createClient(url, key)
}
