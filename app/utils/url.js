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
