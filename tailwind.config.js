const plugin = require('tailwindcss/plugin')
const animate = require('tailwindcss-animate')

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx,vue}',
    './components/**/*.{ts,tsx,vue}',
    './app/**/*.{ts,tsx,vue}',
    './src/**/*.{ts,tsx,vue}',
    './layouts/**/*.vue',
    './composables/**/*.{js,ts}',
    './plugins/**/*.{js,ts}',
    './utils/transitions.js'
  ],
  prefix: '',
  theme: {
    screens: {
      sm: '480px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
      '3xl': '1920px'
    },
    fontFamily: {
      sans: ['Dosis', '"Noto Sans TC"', 'ui-sans-serif', 'system-ui', 'sans-serif', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'],
      dosis: ['Dosis', '"Noto Sans TC"', 'sans-serif'],
      noto: ['"Noto Sans TC"', 'Dosis', 'sans-serif'],
      Noto: ['"Noto Sans TC"', 'sans-serif'],
      serif: ['"Bodoni Moda"', 'Georgia', 'serif'],
      display: ['"Cinzel Decorative"', 'Georgia', 'serif'],
      // 前台主要字型；Roboto 由 nuxt.config.ts 從 Google Fonts 載入，各裝置看到的字型一致
      // 韓文要排在 Noto Sans TC 前面：TC 也含部分韓文字，順序反了同一句會混用兩種字型
      roboto: ['Roboto', '"Noto Sans KR Hangul"', '"Noto Sans TC"', 'sans-serif']
    },
    fontSize: {
      xs: '.75rem',
      sm: '.875rem',
      tiny: '.875rem',
      base: '1rem',
      md: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem',
      '5xl': '3rem',
      '6xl': '4rem',
      '7xl': '5rem'
    },
    fontWeight: {
      thin: 100,
      extralight: 200,
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
      black: 900
    },
    container: {
      center: true,
      padding: {
        DEFAULT: '20px',
        sm: '20px',
        md: '40px'
      },
      screens: {
        sm: '480px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1440px'
      }
    },
    zIndex: {
      '-10': '-10',
      0: 0,
      1: 1,
      2: 2,
      3: 3,
      4: 4,
      5: 5,
      10: 10,
      20: 20,
      25: 25,
      30: 30,
      40: 40,
      50: 50,
      75: 75,
      100: 100,
      auto: 'auto'
    },
    transitionTimingFunction: {
      easeInCubic: 'cubic-bezier(0.32, 0, 0.67, 0)',
      easeOutQuint: 'cubic-bezier(0.33, 1, 0.68, 1)'
    },
    extend: {
      colors: {
        transparent: 'transparent',
        black: '#000',
        white: '#fff',
        ink: '#2d2d2d',
        pr: {
          'sup-light': '#E5EBFF',
          light: '#A8BBFF',
          DEFAULT: '#2D2FCC',
          dark: '#1D19A9'
        },
        sec: {
          light: '#FFE1C6',
          DEFAULT: '#F0923E',
          dark: '#8C4B1D'
        },
        success: {
          DEFAULT: '#ABE06D',
          dark: '#61A035'
        },
        alert: {
          DEFAULT: '#E5484D'
        },
        bgc: {
          paper: '#FCFCFC',
          mist: '#F0F0F0',
          DEFAULT: '#D9D9D9'
        },
        ad: {
          DEFAULT: '#5A78FF',
          light: '#8CD3F8'
        },
        gray: {
          200: '#F6F6F6',
          300: '#EDEDED',
          400: '#DDDDDD',
          500: '#BBBBBB',
          700: '#777777',
          900: '#333333'
        },
        txt: {
          400: '#BBBBBB',
          DEFAULT: '#475467', // 預設文字顏色
          700: '#777777',
          900: '#333333'
        }
      },
      spacing: {
        px: '1px',
        header: '72px', // 固定在頂端的 CommonHeader 高度；內容要避開它時用 h-header／pt-header
        0: '0',
        0.5: '0.125rem',
        1: '0.25rem',
        1.5: '0.375rem',
        2: '0.5rem',
        2.5: '0.625rem',
        3: '0.75rem',
        3.5: '0.875rem',
        4: '1rem',
        5: '1.25rem',
        6: '1.5rem',
        7: '1.75rem',
        8: '2rem',
        9: '2.25rem',
        10: '2.5rem',
        11: '2.75rem',
        12: '3rem',
        14: '3.5rem',
        15: '3.75rem',
        16: '4rem',
        18: '4.5rem',
        20: '5rem',
        24: '6rem',
        28: '7rem',
        30: '7.5rem',
        32: '8rem',
        36: '9rem',
        40: '10rem',
        44: '11rem',
        48: '12rem',
        52: '13rem',
        56: '14rem',
        60: '15rem',
        64: '16rem',
        72: '18rem',
        80: '20rem',
        96: '24rem'
      },
      boxShadow: {
        lg: '0px 10px 15px -3px rgba(0, 0, 0, 0.10), 0px 4px 6px -2px rgba(0, 0, 0, 0.05)',
        btn: '0px 4px 25px rgba(46, 46, 46, 0.1)',
        card: '0px 4px 10px rgba(57, 87, 132, 0.2)',
        filter: '0px 4px 25px rgba(12, 12, 12, 0.1)',
        side: '0px 2px 12px 0px rgba(0, 0, 0, 0.10)'
      },
      borderRadius: {
        none: '0',
        sm: '.125rem',
        3: '.1875rem',
        DEFAULT: '.25rem',
        lg: '.5rem',
        full: '9999px'
      },
      fontSize: {
        /* Desktop / TW / Head */
        'dt/zh/head/2': [
          '1.5rem', { lineHeight: '140%', fontWeight: '700', letterSpacing: '0.96px' }
        ],
        'dt/zh/head/3': [
          '1.125rem', { lineHeight: '140%', fontWeight: '600', letterSpacing: '1.28px' }
        ],
        'dt/zh/head/4': [
          '1rem', { lineHeight: '140%', fontWeight: '700', letterSpacing: '0.96px' }
        ],
        'dt/zh/head/5': [
          '0.875rem', { lineHeight: '140%', fontWeight: '500', letterSpacing: '0.72px' }
        ],
        /* Desktop / TW / Other */
        'dt/zh/body/1': [
          '0.9375rem', { lineHeight: '140%', fontWeight: '400', letterSpacing: '0.64px' }
        ],
        'dt/zh/body/2': [
          '0.875rem', { lineHeight: '140%', fontWeight: '400', letterSpacing: '0.64px' }
        ],
        'dt/zh/minimum': [
          '0.875rem', { lineHeight: '140%', fontWeight: '400', letterSpacing: '0.56px' }
        ],
        /* Buttons */
        'btn/1': [
          '1rem', { lineHeight: '140%', fontWeight: '500', letterSpacing: '0.64px' }
        ],
        'btn/2': [
          '0.875rem', { lineHeight: '140%', fontWeight: '500', letterSpacing: '0.56px' }
        ],
        'btn/3': [
          '0.75rem', { lineHeight: '140%', fontWeight: '400', letterSpacing: '0.48px' }
        ]
      },
      keyframes: {
        spinner: {
          to: { transform: 'rotate(360deg)' }
        },
        'accordion-down': {
          from: { height: 0 },
          to: { height: 'var(--radix-accordion-content-height)' }
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: 0 }
        },
        // Scroll 按鈕下方的箭頭：往下移再回原位；用 translate 屬性，才不會蓋掉置中用的 transform
        'scroll-hint': {
          '0%, 100%': { translate: '0 0' },
          '50%': { translate: '0 6px' }
        }
      },
      animation: {
        spinner: 'spinner 1s steps(8, end) infinite',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'scroll-hint': 'scroll-hint 1.6s ease-in-out infinite'
      }
    }
  },
  // Tailwind 未來相容設定：
  // 僅在裝置支援 hover 時才輸出 hover 規則，避免行動裝置誤觸發 hover 狀態。
  future: {
    hoverOnlyWhenSupported: true
  },
  // 自訂觸控裝置專用 variant：
  // - touch: 元件本身在 touch 裝置按下時套用
  // - group-touch: group 容器在 touch 裝置按下時，套用到子元素
  // 目的：補齊行動端無 hover 的互動回饋（以 active 取代 hover）
  plugins: [
    animate,
    plugin(function ({ addVariant }) {
      addVariant('touch', '@media (hover: none) { &:active }')
      addVariant('group-touch', '@media (hover: none) { :merge(.group):active & }')
    })
  ]
}