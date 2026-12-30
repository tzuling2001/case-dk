/**
 * 各頁 SEO 統一入口。
 *
 * @example
 * // 首頁／沿用站點預設
 * usePageSeo()
 *
 * @example
 * // 內頁覆寫
 * usePageSeo({
 *   title: '里程碑',
 *   description: '十八個開花階段。',
 *   image: '/assets/banner-01.png',
 * })
 *
 * @example
 * // 錯誤頁／草稿
 * usePageSeo({
 *   title: () => '找不到頁面',
 *   description: () => '頁面不存在。',
 *   noIndex: true,
 * })
 *
 * @param {object} [input]
 * @param {string | (() => string) | import('vue').Ref<string>} [input.title]
 * @param {string | (() => string) | import('vue').Ref<string>} [input.description]
 * @param {string | (() => string) | import('vue').Ref<string>} [input.image] 相對或絕對路徑
 * @param {string | (() => string) | import('vue').Ref<string>} [input.path] 覆寫 canonical path
 * @param {string} [input.type='website'] og:type
 * @param {boolean} [input.noIndex=false]
 * @param {boolean} [input.withSiteName=true] 內頁標題自動加「· 站名」
 */
export function usePageSeo(input = {}) {
  const config = useRuntimeConfig()
  const route = useRoute()

  const siteName = config.public.appTitle || ''
  const siteDesc = config.public.appDesc || ''
  // 環境變數設成空字串時會蓋掉 nuxt.config 的 appUrl，改用 site.url（同一個來源，但不會被蓋掉）
  const siteUrl = config.public.appUrl || useSiteConfig().url || ''
  // 部署在子路徑（例如 /case-dk/）時，站內路徑都要接在 baseURL 後面
  const siteRoot = siteUrl
    ? `${siteUrl.replace(/\/$/, '')}${config.app.baseURL || '/'}`
    : ''
  const siteLang = config.public.appDefaultLang || 'zh-Hant'
  const defaultImage = config.public.appOgImage || '/assets/og.png'

  const resolveAbsoluteUrl = (pathOrUrl) => {
    if (!pathOrUrl) return undefined
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
    if (!siteRoot) return pathOrUrl
    // 去掉開頭的 /，讓 new URL 接在 siteRoot 的子路徑後面，而不是蓋掉它
    return new URL(pathOrUrl.replace(/^\//, ''), siteRoot).href
  }

  const resolvedTitle = computed(() => {
    const pageTitle = toValue(input.title)
    if (!pageTitle) return siteName
    if (input.withSiteName === false || pageTitle === siteName) return pageTitle
    return siteName ? `${pageTitle} · ${siteName}` : pageTitle
  })

  const resolvedDescription = computed(
    () => toValue(input.description) || siteDesc,
  )

  const resolvedImage = computed(() =>
    resolveAbsoluteUrl(toValue(input.image) || defaultImage),
  )

  const resolvedPath = computed(() => toValue(input.path) || route.path || '/')
  const canonical = computed(() => resolveAbsoluteUrl(resolvedPath.value))
  const ogType = input.type || 'website'

  useHead({
    // 標題已在 resolvedTitle 組好「頁名 · 站名」，關掉 nuxt-seo-utils 預設的「%s | 站名」模板以免重複
    titleTemplate: '%s',
    htmlAttrs: {
      lang: siteLang,
    },
    link: computed(() =>
      canonical.value
        ? [{ rel: 'canonical', href: canonical.value }]
        : [],
    ),
  })

  useSeoMeta({
    title: () => resolvedTitle.value,
    description: () => resolvedDescription.value,
    ogTitle: () => resolvedTitle.value,
    ogDescription: () => resolvedDescription.value,
    ogType,
    ogUrl: () => canonical.value,
    ogImage: () => resolvedImage.value,
    ogLocale: siteLang,
    ogSiteName: siteName || undefined,
    twitterCard: 'summary_large_image',
    twitterTitle: () => resolvedTitle.value,
    twitterDescription: () => resolvedDescription.value,
    twitterImage: () => resolvedImage.value,
    robots: input.noIndex ? 'noindex, nofollow' : undefined,
  })

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    image: resolvedImage,
    canonical,
  }
}
