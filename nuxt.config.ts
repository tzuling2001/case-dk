// https://nuxt.com/docs/api/configuration/nuxt-config
// VERCEL_PROJECT_PRODUCTION_URL 由 Vercel 自動提供（正式網域，不含 https://）；沒設 NUXT_PUBLIC_APP_URL 時用它
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
const siteUrl = process.env.NUXT_PUBLIC_APP_URL
  || (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:3000')
const siteName = process.env.NUXT_PUBLIC_APP_TITLE || ''
const siteDescription = process.env.NUXT_PUBLIC_APP_DESC || ''
const siteLang = process.env.NUXT_PUBLIC_APP_DEFAULT_LANG || 'zh-Hant'
const isProd = process.env.NODE_ENV === 'production'
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const withBase = (path) => `${baseURL.replace(/\/$/, '')}${path}`
// 含子路徑的完整站點網址（site.url 只填網域，nuxt-site-config 會自己接 baseURL）
const siteRootUrl = `${siteUrl.replace(/\/$/, '')}${baseURL}`

if (!process.env.NUXT_PUBLIC_SUPABASE_URL || !process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY) {
  throw new Error(
    '缺少 NUXT_PUBLIC_SUPABASE_URL／NUXT_PUBLIC_SUPABASE_ANON_KEY 環境變數，請設定後再啟動或建置（本機可參考 .env.example）。',
  )
}

// CSP 的 connect-src／img-src／media-src 要涵蓋 Supabase（REST API + Storage 檔案都走同一個 origin）
const supabaseOrigin = new URL(process.env.NUXT_PUBLIC_SUPABASE_URL).origin

// 後台縮圖／封面圖欄位允許管理者貼任意 http(s) 圖片網址（見 app/utils/url.js 的 isSafeHref），
// 無法預先列出網域白名單，img-src 因此放寬到任意 https。
// script-src 的 unsafe-inline：Nuxt 4 在產出的靜態頁面裡會內嵌 window.__NUXT__ / __NUXT_SITE_CONFIG__
// 這兩段 inline script（含 runtime config，內容每次 build 都不同），屬於框架核心機制、關不掉，
// 用 CSP hash 會因為 runtime config（如 anon key）變動而要每次 build 後重算，維護成本過高，
// 因此在這裡放行 inline script；本專案已確認沒有 v-html，且所有 URL 欄位皆有協定過濾，殘留風險可接受。
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  `img-src 'self' https: data: ${supabaseOrigin}`,
  `media-src 'self' ${supabaseOrigin}`,
  `connect-src 'self' ${supabaseOrigin}`,
  'frame-src https://www.youtube.com https://www.youtube-nocookie.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: true,

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    'nuxt-schema-org',
    'nuxt-seo-utils',
    'nuxt-site-config',
  ],

  // 指定既有的 main.css，避免模組再注入一份預設 tailwind.css
  tailwindcss: {
    cssPath: '~/assets/css/main.css',
  },

  /**
   * NUXT_PUBLIC_* 會依鍵名自動覆寫 public 底下的對應欄位
   * 例：NUXT_PUBLIC_APP_TITLE → public.appTitle
   */
  runtimeConfig: {
    public: {
      appTitle: siteName,
      appDesc: siteDescription,
      appDefaultLang: siteLang,
      appUrl: siteUrl,
      appOgImage: process.env.NUXT_PUBLIC_APP_OG_IMAGE || '/assets/og.png',
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY,
    },
  },

  /**
   * @nuxtjs/seo 共用站點設定：sitemap／robots／canonical／schema 都吃這裡
   */
  site: {
    url: siteUrl,
    name: siteName,
    description: siteDescription,
    defaultLocale: siteLang,
    indexable: isProd,
  },

  robots: {
    robotsTxt: baseURL === '/',
    disallow: ['/cms', '/cms/**'],
  },

  sitemap: {
    exclude: ['/cms', '/cms/**'],
  },

  schemaOrg: {
    identity: {
      type: 'Organization',
      name: siteName,
      url: siteRootUrl,
      logo: `${siteUrl.replace(/\/$/, '')}${withBase('/assets/lilies-logo.png')}`,
    },
  },

  app: {
    // 建置／路由層設定；對應 .env 的 NUXT_APP_BASE_URL
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    /**
     * 全站靜態 head 基準（charset / viewport 由 Nuxt 預設注入）
     * 動態 SEO 在 app.vue，吃 runtimeConfig
     */
    head: {
      htmlAttrs: {
        lang: siteLang,
      },
      meta: [
        { name: 'theme-color', content: '#b5cfe8' },
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'color-scheme', content: 'light' },
      ],
      link: [
        // 支援 SVG 的瀏覽器用 SVG，其他用 ico；iOS 主畫面只吃 PNG
        { rel: 'icon', type: 'image/x-icon', href: withBase('/favicon.ico'), sizes: '16x16 32x32 48x48' },
        { rel: 'icon', type: 'image/svg+xml', href: withBase('/favicon.svg'), sizes: 'any' },
        { rel: 'apple-touch-icon', href: withBase('/apple-touch-icon.png'), sizes: '180x180' },
        { rel: 'manifest', href: withBase('/site.webmanifest') },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: withBase('/fonts/noto-sans-kr-hangul.css') },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400&family=Cinzel+Decorative:wght@400;700&family=Dosis:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;600&family=Roboto:wght@300;400;500;700&display=swap',
        },
      ],
    },
  },

  nitro: {
    compressPublicAssets: true,
  },

  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': CSP,
        ...(isProd
          ? {
              'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            }
          : {}),
      },
    },
    '/cms/**': {
      robots: 'noindex, nofollow',
    },
  },
})
