const isAbsoluteUrl = (path) => /^(https?:)?\/\//.test(path)

/**
 * public 底下的路徑接上 app.baseURL，部署在子路徑（例如 /case-dk/）時才不會失效
 * 完整網址（例如後台上傳到 Supabase 的檔案）直接回傳
 */
export const withBase = (base, path) =>
  isAbsoluteUrl(path) ? path : `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`

/** 目前路徑是否為某頁或其子頁，例如 /photos/archive 屬於 /photos */
export const isPathWithin = (path, parent) => {
  const trim = (value) => value.replace(/\/+$/, '')
  return trim(path) === trim(parent) || path.startsWith(`${trim(parent)}/`)
}

const SAFE_PROTOCOLS = ['http:', 'https:']

/**
 * 判斷一個值能不能安全放進 href / src：只允許 http(s) 或站內 `/` 開頭路徑，
 * 擋掉 javascript: / data: 等會被瀏覽器執行的協定。空值視為安全（由呼叫端決定要不要渲染）。
 */
export function isSafeHref(value) {
  const v = String(value ?? '').trim()
  if (!v) return true
  if (v.startsWith('/') && !v.startsWith('//')) return true
  try {
    return SAFE_PROTOCOLS.includes(new URL(v).protocol)
  } catch {
    return false
  }
}
