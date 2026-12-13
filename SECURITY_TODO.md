# 安全性待辦清單

> 狀態：待處理（尚未實作）
> 建立日期：2026-11-30
> 範圍：前台（Nuxt）、後台 `/cms`、Supabase 資料庫（RLS、migration、seed）、依賴套件

## 目前狀況摘要

- `/cms/*` 沒有任何登入驗證，`app/middleware/` 不存在，任何人都能開啟後台。
- 以下資料表的寫入政策皆為 `USING (true)` / `WITH CHECK (true)`，只要拿到 anon key 就能新增、修改、刪除：
  - `milestones`（INSERT / UPDATE / DELETE）
  - `covers`（INSERT / UPDATE / DELETE）
  - `site_settings`（INSERT / UPDATE）
- anon key 會出現在前端 bundle 中（`nuxt.config.ts`、`useSupabase.js` 的 fallback 值）。anon key 本身是公開的，所以安全性完全取決於 RLS 是否正確。
- `posts` 表的政策允許 `author_id IS NULL` 的匿名寫入。目前前台沒有使用這張表，但它已存在於資料庫中。
- 前台會把資料庫的 URL 欄位直接放進 `href` / `src`（例如 `covers.url`、`milestones.cover_img`、`site_settings.header` 的導覽 `value`），目前沒有協定（scheme）檢查。
- `yarn audit` 結果：103 個已知漏洞（3 Critical、36 High、44 Moderate、20 Low）。

---

## P0：必須先處理（開放後台與寫入前）

### [x] 1. 後台加上登入驗證

- **問題**：`/cms` 與 `/cms/**` 沒有任何存取控制，僅靠 `noindex` 與 robots 規則隱藏。
- **位置**：`app/pages/cms/**`、`app/layouts/cms.vue`（缺少 middleware）。
- **建議做法**：
  - 使用 Supabase Auth（Email + 密碼，或 Magic Link）。
  - 新增 `app/middleware/cms-auth.global.js` 或 `cms.js`，檢查 session，未登入導向 `/cms/login`。
  - 新增 `app/pages/cms/login.vue`。
  - 正式環境關閉公開註冊（Supabase Auth 設定 `Disable sign ups`），只用邀請方式建立管理者帳號。
- **完成判斷**：未登入造訪 `/cms` 會被導向登入頁；登入後可正常讀寫。

### [x] 2. 收緊 RLS：寫入僅限已登入管理者

- **問題**：`milestones`、`covers`、`site_settings` 的寫入政策對匿名者開放。
- **位置**：`supabase/migrations/20261101143000_create_milestones_table.sql`、`20261130100000_create_site_settings.sql`、`20261130100100_create_covers_table.sql`。
- **建議做法**：
  - 新增 migration（不要直接修改舊 migration），先 `DROP POLICY` 再建立新政策。
  - 寫入政策改為 `TO authenticated`，並限定管理者，例如比對 `auth.uid()` 或 JWT claim（如 `app_metadata.role = 'admin'`）。
  - SELECT 政策維持公開（前台需要讀取）。
  - `milestones` 的 UPDATE 政策補上 `WITH CHECK`。
- **完成判斷**：
  - 用 anon key 執行 INSERT / UPDATE / DELETE 皆被拒絕（回傳錯誤或影響 0 筆）。
  - 用管理者帳號登入後，後台的新增、修改、刪除正常運作。

### [ ] 3. 處理 `posts` 表的政策

- **問題**：`Users can create their own posts` 政策允許 `author_id IS NULL`，等於匿名可寫入；`Users can update their own posts` 同樣允許 `author_id IS NULL` 的列被任何人修改。沒有 DELETE 政策也沒有 `WITH CHECK`。
- **位置**：`supabase/migrations/20261011093633_create_posts_table.sql`。
- **建議做法**：
  - 若目前不需要，直接 `DROP TABLE posts`（需先確認沒有資料要保留）。
  - 若需要保留，改為只允許 `authenticated` 且 `author_id = auth.uid()`，並移除 `IS NULL` 條件。
- **完成判斷**：匿名者無法對 `posts` 做任何寫入。

### [ ] 4. URL 欄位協定檢查（防止 `javascript:` 等注入）

- **問題**：DB 中的 URL 欄位直接用於 `href` 與 `src`。若後台被不當輸入（例如 `javascript:alert(1)`），會在前台造成 XSS。
- **受影響欄位**：
  - `milestones.url`、`milestones.cover_img`
  - `covers.url`、`covers.thumb`
  - `site_settings`（`header.social.instagram`、`header.nav[].value` 中 `type = link` 的項目）
- **建議做法**：
  - **資料庫層**：加上 CHECK 約束，例如 `url IS NULL OR url ~* '^https?://'`；導覽內部路徑需以 `/` 開頭，且不得以 `//` 開頭。
  - **前端層**：渲染前以白名單（`http:` / `https:` / 站內 `/` 路徑）過濾，不合法則不輸出連結。
  - **後台層**：表單加上格式驗證與錯誤提示。
- **完成判斷**：嘗試寫入 `javascript:` 或 `data:` URL 會被拒絕，前台也不會輸出。

---

## P1：上線前應處理

### [ ] 5. 舊版 `/old` 頁面的 `innerHTML` XSS 面

- **問題**：`app/scripts/app.js` 以字串模板搭配 `innerHTML` 寫入畫面（共 7 處）。部分資料直接插入未經 `safe()` 的內容，例如 `${r[3]}`（直播 ID）。目前資料是靜態的，但若未來改由資料庫來源，風險會變高。
- **建議做法**：
  - 所有插值一律經過 `safe()`，或改用 `textContent` / DOM API 建立元素。
  - 若 `/old` 不再需要，考慮移除或封存。
- **完成判斷**：以含 `<img onerror=...>` 等字串的測試資料渲染，不會執行腳本。

### [ ] 6. 資料欄位的長度與格式約束

- **問題**：`title`、`description`、`original`、`date` 等欄位沒有長度與格式限制。`date` 目前是 `TEXT`，只靠前端判斷。
- **建議做法**：
  - `date` 加 CHECK（`YYYY` 或 `YYYY-MM-DD`）。
  - 文字欄位加長度上限（例如 `char_length(title) <= 200`）。
  - 前後台同步驗證。
- **完成判斷**：超長或格式錯誤的資料寫入失敗。

### [ ] 7. 內容安全政策（CSP）與安全標頭

- **問題**：`nuxt.config.ts` 的 `routeRules` 只設定了部分標頭，缺少 `Content-Security-Policy`。
- **建議做法**：
  - 依實際來源設定 `script-src`、`img-src`、`connect-src`、`font-src`、`frame-src`。需涵蓋 Supabase（`connect-src`）、YouTube 縮圖（`i.ytimg.com`）、Google Fonts、Weverse / phinf 圖片等。
  - 先以 `Content-Security-Policy-Report-Only` 觀察，再切換為強制模式。
- **完成判斷**：CSP 報告無非預期的違規，主要頁面功能正常。

### [ ] 8. 修正依賴漏洞

- **問題**：`yarn audit` 回報 103 個漏洞，其中 3 個 Critical、36 個 High。
- **建議做法**：
  - 執行 `yarn audit --level high` 逐一確認是否位於執行期（runtime）路徑；僅在建置時使用的套件風險較低。
  - 能升級的優先升級，無法升級的評估 `resolutions` 或替代方案。
  - 加入 CI 定期掃描。
- **完成判斷**：Critical 與 runtime 相關的 High 漏洞已處理或有書面風險說明。

### [ ] 9. CMS 錯誤訊息避免洩漏資料庫細節

- **問題**：後台直接顯示 `error.message`，可能暴露 DB 結構、約束名稱等資訊。
- **位置**：`app/pages/cms/**`。
- **建議做法**：對使用者顯示通用訊息（如「儲存失敗，請稍後再試」），詳細錯誤僅寫入 console 或後端 log。
- **完成判斷**：刻意觸發錯誤時，畫面不出現 SQL 或約束相關字樣。

---

## P2：維運與設定

### [ ] 10. 移除 anon key 與本機 URL 的 fallback

- **問題**：`nuxt.config.ts` 與 `app/composables/useSupabase.js` 寫死本機 demo 的 URL 與 anon key 作為預設值。若正式環境忘記設定環境變數，會連到 `127.0.0.1`，容易造成誤判。
- **建議做法**：正式環境缺少 `NUXT_PUBLIC_SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_ANON_KEY` 時直接報錯，不要使用 fallback。
- **完成判斷**：未設定環境變數時 build 或啟動會失敗並給出明確訊息。

### [ ] 11. 確認 service_role / secret key 不會進入前端或版本庫

- **現況**：`.gitignore` 已忽略 `.env` 與 `.env.*`（保留 `.env.example`），目前前端程式碼中沒有 service_role key。
- **建議做法**：
  - 部署前再確認一次 `git log -p` 沒有外洩的金鑰。
  - 若曾經外洩，立即在 Supabase 後台輪替（rotate）金鑰。
- **完成判斷**：版本庫與前端 bundle 中搜尋不到 `service_role` 或 `sb_secret_`。

### [ ] 12. 禁止在正式環境執行 `db reset` 與 seed

- **問題**：`supabase/seed.sql` 開頭會 `TRUNCATE milestones`，`supabase db reset` 會清空所有資料。
- **建議做法**：
  - 在 README 或 Makefile 註明此指令僅限本機。
  - Makefile 的 `db-reset` 加上防呆，偵測到非本機 URL 時拒絕執行。
- **完成判斷**：對正式專案執行 reset 會被阻擋。

### [ ] 13. 後台操作稽核

- **問題**：目前無法得知是誰修改了資料。
- **建議做法**：資料表加上 `updated_by`（預設 `auth.uid()`），或建立 audit log 表與觸發器。
- **完成判斷**：每筆修改都能追溯到操作者與時間。

### [ ] 14. 濫用防護

- **問題**：即使收緊寫入，公開的 REST API 仍可被大量請求。
- **建議做法**：登入頁加上 rate limit 或 CAPTCHA（Supabase Auth 支援）；必要時對 Supabase 專案設定用量告警。
- **完成判斷**：連續多次錯誤登入會被限制。

---

## 建議執行順序

1. P0-1 登入驗證 → P0-2 RLS 收緊（兩者要一起驗收，否則後台會無法寫入）
2. P0-3 處理 `posts`、P0-4 URL 檢查
3. P1 全部
4. P2

## 驗收方式（每次改動後）

- 用 anon key 直接呼叫 REST API，嘗試寫入、修改、刪除，應全部失敗。
- 未登入造訪 `/cms` 應被導向登入頁。
- 執行 `yarn audit --level high` 與 `yarn build`。
- 搭配本機 `supabase start` 與 `supabase db reset` 驗證 migration。
