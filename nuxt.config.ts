// https://nuxt.com/docs/api/configuration/nuxt-config
const siteUrl = process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000'
const siteName = process.env.NUXT_PUBLIC_APP_TITLE || ''
const siteDescription = process.env.NUXT_PUBLIC_APP_DESC || ''
const siteLang = process.env.NUXT_PUBLIC_APP_DEFAULT_LANG || 'zh-Hant'
const isProd = process.env.NODE_ENV === 'production'
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const withBase = (path) => `${baseURL.replace(/\/$/, '')}${path}`
// 含子路徑的完整站點網址（site.url 只填網域，nuxt-site-config 會自己接 baseURL）
const siteRootUrl = `${siteUrl.replace(/\/$/, '')}${baseURL}`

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
      appOgImage: process.env.NUXT_PUBLIC_APP_OG_IMAGE || '/assets/key-visual.jpg',
      // 本機 Supabase demo 預設；正式環境用 NUXT_PUBLIC_SUPABASE_* 覆寫
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321',
      supabaseAnonKey:
        process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY
        || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0',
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
    // 搜尋引擎只讀網域根目錄的 /robots.txt，部署在子路徑時產生了也不會生效（模組也會報錯）
    // 頁面層的 noindex meta 仍由 routeRules 的 robots 控制
    robotsTxt: baseURL === '/',
    disallow: ['/old', '/cms', '/cms/**'],
  },

  sitemap: {
    exclude: ['/old', '/cms', '/cms/**'],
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
        { rel: 'icon', type: 'image/x-icon', href: withBase('/favicon.ico') },
        { rel: 'apple-touch-icon', href: withBase('/assets/lilies-logo.png') },
        { rel: 'manifest', href: withBase('/site.webmanifest') },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: withBase('/fonts/noto-sans-kr-hangul.css') },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400&family=Cinzel+Decorative:wght@400;700&family=Dosis:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;600&family=Inter:wght@300;400;500;700&display=swap',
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
        ...(isProd
          ? {
              'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            }
          : {}),
      },
    },
    '/old': {
      robots: 'noindex, nofollow',
    },
    '/cms/**': {
      robots: 'noindex, nofollow',
    },
  },
})
