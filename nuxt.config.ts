// https://nuxt.com/docs/api/configuration/nuxt-config
const siteUrl = process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000'
const siteName = process.env.NUXT_PUBLIC_APP_TITLE || ''
const siteDescription = process.env.NUXT_PUBLIC_APP_DESC || ''
const siteLang = process.env.NUXT_PUBLIC_APP_DEFAULT_LANG || 'zh-Hant'
const isProd = process.env.NODE_ENV === 'production'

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
    disallow: ['/old'],
  },

  sitemap: {
    exclude: ['/old'],
  },

  schemaOrg: {
    identity: {
      type: 'Organization',
      name: siteName,
      url: siteUrl,
      logo: `${siteUrl}/assets/lilies-logo.png`,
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
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/assets/lilies-logo.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400&family=Cinzel+Decorative:wght@400;700&family=Dosis:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;600&display=swap',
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
  },
})
