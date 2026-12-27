# 安全性待辦清單

> 範圍：前台（Nuxt）、後台 `/cms`、Supabase 資料庫（RLS、migration、seed）、依賴套件

## 目前狀況摘要

- `/cms/**` 已有登入驗證（`app/middleware/cms-auth.global.js` + `app/pages/cms/login.vue`），未登入導向登入頁；雲端專案已關閉公開註冊，管理者帳號以邀請方式（Dashboard 手動建立）管理。
- `milestones`、`covers`、`site_settings`、`serenade_episodes`、`serenade_categories`、`live_recaps` 六張表，以及 `milestones`/`serenade`/`covers`/`live-recaps`/`videos` 五個 storage bucket，寫入政策皆為 `TO authenticated`；SELECT 維持公開。
- `posts` 表已移除。
- `nuxt.config.ts`／`useSupabase.js` 已移除本機 URL／anon key 的 fallback，缺環境變數時直接報錯。
- URL 欄位（`url`/`thumb`/`cover_img` 等）已在渲染層、CMS 表單層、資料庫層三層過濾協定。
- `date` 格式與主要文字欄位長度已有 DB 層 CHECK 約束，CMS 表單同步 `maxlength`。
- 六張主要表都有 `updated_by`／`updated_at`，由觸發器自動帶入。
- CMS 後台讀寫錯誤統一透過 `app/utils/cmsError.js` 的 `toCmsErrorMessage()` 轉換，畫面只顯示通用訊息。
- `make db-reset` 有防呆，確認本機 Supabase stack 有啟動才執行。
- `yarn audit`：61 個已知漏洞（0 Critical、30 High、20 Moderate、11 Low），0 Critical 皆非執行期路徑。

---

## P0：必須先處理（開放後台與寫入前）

### [x] 1. 後台登入驗證
### [x] 2. 收緊 RLS：寫入僅限已登入管理者
### [x] 3. 處理 `posts` 表的政策

### [x] 4. URL 欄位協定檢查（防止 `javascript:` 等注入）

- `app/utils/url.js` 的 `isSafeHref()`：只允許 `http:`／`https:` 或站內 `/` 開頭路徑。
- 前台渲染層：`Header.vue`、`Milestone.vue`、`MemoriesSection.vue`、`app/utils/serenade.js`。
- CMS 表單層：`MilestoneForm.vue`、`CoverForm.vue`、`LiveRecapForm.vue`、`SerenadeEpisodeForm.vue`、`cms/shared.vue`。
- 資料庫層：`supabase/migrations/20261227030000_add_url_protocol_checks.sql`，對 `milestones`/`covers`/`live_recaps`/`serenade_episodes` 的 url／縮圖欄位加 CHECK 約束。

---

## P1：上線前應處理

### [x] 5. 舊版 `/old` 頁面的 `innerHTML` XSS 面（`/old` 頁面已整頁移除）

### [x] 6. 資料欄位的長度與格式約束

- `supabase/migrations/20261227040000_add_field_length_and_format_checks.sql`：`date` 欄位 CHECK `^\d{4}(-\d{2}-\d{2})?$`；主要文字欄位（`title`/`name`/`category`/`tag`/`original`/`description`）加長度上限。
- CMS 表單同步 `maxlength`（`MilestoneForm.vue`、`CoverForm.vue`、`LiveRecapForm.vue`、`SerenadeEpisodeForm.vue`）。
- `site_settings` 是 JSONB，沒有 DB 層 CHECK，僅前端把關。

### [x] 7. 內容安全政策（CSP）與安全標頭

- `nuxt.config.ts` 的 `routeRules['/**'].headers` 已加上 `Content-Security-Policy`：`connect-src`/`img-src`/`media-src` 涵蓋 Supabase origin（從 `NUXT_PUBLIC_SUPABASE_URL` 動態算出）、`font-src`/`style-src` 涵蓋 Google Fonts、`frame-src` 涵蓋 YouTube、`object-src 'none'`、`base-uri 'self'`、`form-action 'self'`。
- `img-src` 放寬到任意 `https:`：CMS 縮圖／封面圖欄位允許管理者貼任意圖片網址，無法預先列出網域白名單。
- `script-src 'self' 'unsafe-inline'`：Nuxt 4 靜態產出頁面內嵌的 `window.__NUXT__`／`window.__NUXT_SITE_CONFIG__` 需要 inline script 執行；本專案無 `v-html`、URL 欄位皆有協定過濾，殘留風險可接受。
- **限制**：GitHub Pages 不支援自訂 HTTP 回應標頭，`routeRules.headers`（CSP、`X-Content-Type-Options`、`X-Frame-Options`、HSTS 等）目前在正式站上不會生效，只有本機 `yarn dev` 的 Nitro server 環境有作用。預計遷移到 Vercel 後才會真正生效（見 `docs/261227-project_status.md`）。

### [x] 8. 修正依賴漏洞

- `yarn audit`：103 個（3 Critical、36 High）→ 61 個（**0 Critical**、30 High、20 Moderate、11 Low）。
- `nuxt` 4.5.2 → 4.7.1；`package.json` 新增 `"resolutions": { "vite": "^8.4.6" }` 統一巢狀 vite 版本；`@supabase/supabase-js`／`gsap`／`vue`／`vue-router` 升級到既有 semver 範圍內最新版。
- 開發環境需求：`nuxt@4.7.1` 要求 node `^22.22.3 || ^24.15.0 || >=26.0.0`，本機以 `nvm use v24.15.0` 執行。
- `@nuxtjs/robots`／`@nuxtjs/sitemap`／`nuxt-schema-org`／`nuxt-seo-utils`／`nuxt-site-config`／`tailwindcss`（v4）有跨主版號更新可用，尚未處理，留待之後個別驗證。
- 剩餘 30 個 High 均來自 `node-forge`、`tar`，只掛在 `nuxt` 建置工具鏈下，不進入瀏覽器執行的程式碼或靜態輸出。
- CI 定期掃描尚未加入。

### [x] 9. CMS 錯誤訊息避免洩漏資料庫細節

- `app/utils/cmsError.js` 的 `toCmsErrorMessage()`：完整錯誤印在 console，畫面只顯示通用訊息。
- `app/pages/cms/**` 所有讀寫錯誤已改用此函式；`BatchImportButton.vue` 的 CSV 格式解析錯誤（非 DB 錯誤）維持顯示原訊息。

---

## P2：維運與設定

### [x] 10. 移除 anon key 與本機 URL 的 fallback

- `nuxt.config.ts`：缺 `NUXT_PUBLIC_SUPABASE_URL`／`NUXT_PUBLIC_SUPABASE_ANON_KEY` 時直接 `throw Error`。
- `app/composables/useSupabase.js`：移除 `LOCAL_URL`/`LOCAL_ANON_KEY`，缺值時 `useSupabase()` 直接報錯。

### [x] 11. 確認 service_role / secret key 不會進入前端或版本庫

- `git log --all -p` 與工作區 `grep` 搜尋 `service_role`／`sb_secret_`：僅出現在文件說明文字，無真實金鑰值外洩。
- `.gitignore` 已忽略 `.env`／`.env.*`（保留 `.env.example`）。
- 後續每次部署前建議重跑一次同樣的搜尋做例行確認。

### [x] 12. 禁止在正式環境執行 `db reset` 與 seed

- `supabase db reset`（不加 `--remote`）本身固定只對本機 Docker stack 操作。
- `Makefile` 的 `db-reset` 加了確認本機 stack 有啟動的防呆。

### [x] 13. 後台操作稽核

- `supabase/migrations/20261227050000_add_cms_audit_trail.sql`：六張可寫表加 `updated_by`（`REFERENCES auth.users(id)`），`set_updated_by_and_at()` 觸發器自動帶入 `auth.uid()` 與 `now()`。

### [x] 14. 濫用防護

- **rate limit**：本機 `supabase/config.toml` 的 `[auth.rate_limit]`：`sign_in_sign_ups = 30`（每 5 分鐘、每 IP）、`token_verifications = 30`、`token_refresh = 150`。這些是 Supabase 平台層級的內建設定，託管服務（含免費方案）預設即套用，不受專案 `config.toml` 控制，不需額外設定。
- **CAPTCHA**（進階加強，未做）：hCaptcha／Cloudflare Turnstile，Supabase Auth 原生支援。需使用者自行申請 sitekey/secret，之後再接到 Supabase Dashboard 與 `cms/login.vue`。

---

## 附帶功能（非安全性待辦，同一批次順手做的）

- **CMS 操作紀錄**：`supabase/migrations/20261227060000_add_cms_audit_log.sql`，`cms_audit_log` 表 + 觸發器記錄六張可寫表的 INSERT/UPDATE/DELETE（操作者、時間、異動前後資料），僅 `authenticated` 可讀。頁面：`app/pages/cms/audit-log/index.vue`。
- **CMS 列表真分頁**：`app/composables/useCmsPage.js`，Supabase `.range()` 分頁 + `.ilike()` 搜尋，套用於 `milestones`/`covers`/`serenade`/`live-recaps`/`audit-log`，換頁自動滾動回頁面頂部。

## 尚未處理

- P2-14 的 CAPTCHA：待使用者自行申請 hCaptcha／Turnstile sitekey。

## 驗收方式（每次改動後）

- 用 anon key 直接呼叫 REST API，嘗試寫入、修改、刪除，應全部失敗。
- 未登入造訪 `/cms` 應被導向登入頁。
- 執行 `yarn audit --level high` 與 `yarn build`。
- 搭配本機 `supabase start` 與 `supabase db reset` 驗證 migration。
