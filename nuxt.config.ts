// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: true,

  modules: ['@nuxtjs/tailwindcss'],

  // 指定既有的 main.css，避免模組再注入一份預設 tailwind.css
  tailwindcss: {
    cssPath: '~/assets/css/main.css',
  },

  css: [
    '~/assets/css/style.css',
    '~/assets/css/experience.css',
  ],

  /**
   * NUXT_PUBLIC_* 會依鍵名自動覆寫 public 底下的對應欄位
   * 例：NUXT_PUBLIC_APP_TITLE → public.appTitle
   * 預設留空，實際值只從 .env 來
   */
  runtimeConfig: {
    public: {
      appTitle: '',
      appDesc: '',
      appDefaultLang: '',
      appUrl: '',
    },
  },

  app: {
    // 建置／路由層設定；對應 .env 的 NUXT_APP_BASE_URL
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      htmlAttrs: {
        lang: process.env.NUXT_PUBLIC_APP_DEFAULT_LANG || '',
      },
      title: process.env.NUXT_PUBLIC_APP_TITLE || '',
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      meta: [
        {
          name: 'description',
          content: process.env.NUXT_PUBLIC_APP_DESC || '',
        },
      ],
    },
  },
})
