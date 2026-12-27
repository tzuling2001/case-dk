# 專案現況與架構整理（2026-12-27）

> 安全性待辦清單見 `SECURITY_TODO.md`，本文件不重複列出細節。

## 一、架構

```
雲端 Supabase（production，project ref: cggobrvtwbqhylbuweag）
  ├─ milestones / covers / site_settings / serenade_episodes /
  │  serenade_categories / live_recaps / cms_audit_log 等資料表
  │  （RLS：SELECT 公開，寫入限 authenticated）
  ├─ storage bucket：milestones / serenade / covers / live-recaps / videos
  ├─ Auth（Email＋密碼，已關閉公開註冊，管理者帳號邀請制）
  └─ 自動產生的 REST API
        ▲
        │ supabase-js（useSupabase，瀏覽器端為 singleton client）
        │
Nuxt 4（ssr: true，但以 `yarn generate` 產出靜態站）
  ├─ 前台：Header / Milestone / MemoriesSection 等皆於 SSR／generate 階段用 useAsyncData 讀取
  └─ /cms 後台：登入後純前端直連 Supabase 讀寫，middleware 僅在瀏覽器端檢查 session

本機：另跑一份 Docker 版 Supabase（`supabase start`，127.0.0.1:54321），
      結構由 `supabase/migrations/` 建立，與雲端共用同一套 migration 歷史。

部署：GitHub Actions → nuxt generate（SSG）→ GitHub Pages。預定改部署到 Vercel（見第三節）。
```

### 前台的 Supabase 呼叫方式

| 元件 | 頁面 | 資料 | 呼叫方式 | 時機 |
|---|---|---|---|---|
| `Header.vue` | 全站 | `site_settings`（選單） | `useSiteSettings` → `useAsyncData` | SSR／generate 時 |
| `MemoriesSection.vue` | `/covers`、`/live-recap` | `covers`／`live_recaps`、`site_settings` | `useAsyncData` | SSR／generate 時 |
| `Milestone.vue` | `/` | `site_settings`（文案）、`milestones` | `useSiteSettings`／`useAsyncData` | SSR／generate 時 |

前台公開頁面皆在 SSR／generate 階段抓資料。`/cms/**` 用 `onMounted` 抓資料（登入保護、不需 SEO）。

### 資料共享方式

| 內容 | 存放位置 | 是否透過 git 共享 |
|---|---|---|
| 資料表結構、RLS 政策 | `supabase/migrations/*.sql` | ✅ |
| 初始／既有資料 | 對應的 migration 或 `supabase/seed.sql` | ✅ |
| `/cms` 後台改過的內容 | 雲端資料庫（單一真實來源） | ❌ |

---

## 二、進度總覽

### 已完成

| 區塊 | 內容 |
|---|---|
| 資料表與 RLS | 六張主要表寫入限 `authenticated`，SELECT 公開；五個 storage bucket 同步收緊 |
| 登入驗證 | `cms/login.vue` ＋ `app/middleware/cms-auth.global.js`（僅瀏覽器端檢查 session） |
| 雲端專案 | 已建立並 link（`cggobrvtwbqhylbuweag`），已關閉公開註冊 |
| 後台功能 | 里程碑／翻唱／小夜曲／直播回顧／首頁影片／共用設定的列表、新增、編輯、刪除頁面；列表頁皆已套用資料庫層真分頁（`useCmsPage.js`） |
| 操作稽核 | `cms_audit_log` 表 + 觸發器記錄六張可寫表的異動；`cms/audit-log` 頁面可查詢 |
| 前台串接 | Header、Milestone、MemoriesSection（`/covers`、`/live-recap`）皆為 SSR／generate 階段讀取 |
| 安全性 | `SECURITY_TODO.md` 的 P0／P1／P2 全部項目已完成 |
| CI 部署流程 | `deploy.yml` 使用 Yarn、Node 24、`NUXT_APP_BASE_URL` 子路徑設定；`NUXT_PUBLIC_SUPABASE_URL`／`NUXT_PUBLIC_SUPABASE_ANON_KEY` 兩個 GitHub Secrets 已設定 |
| 舊版清理 | `/old` 頁面與相關遺留檔案（`app/data/{data,media,index}.js`、`app/scripts/experience.js`、`scripts/generate-milestones-seed.mjs`）已移除 |

### 還沒完成

| 項目 | 現況 |
|---|---|
| 部署方式 | 目前是 GitHub Pages，預定改到 Vercel，尚未遷移 |
| `/photos`、`/dk-time` 內容 | 頁面已存在，內容為「敬請期待」佔位 |
| Migration 推送 | URL 協定檢查、欄位長度約束、操作稽核、操作紀錄表、移除 `live_recaps.description` 等 migration 只套用在本機，尚未推上雲端 |
| CAPTCHA（P2-14） | 需使用者自行申請 hCaptcha／Turnstile sitekey |

---

## 三、部署方式：GitHub Pages → Vercel

GitHub Pages 不支援自訂 HTTP 回應標頭，`nuxt.config.ts` 的 `routeRules.headers`（CSP、`X-Frame-Options`、HSTS 等）在正式站上不會生效，只有本機 `yarn dev` 的 Nitro server 環境有作用。Vercel 透過 Nitro 的 `vercel` preset 可以讓這些標頭真正生效。

遷移待辦：
- 設定 Nitro preset（`nitro.preset: 'vercel'` 或等效設定）
- 移除／調整 GitHub Pages 專用設定（`NUXT_APP_BASE_URL=/case-dk/`、`.nojekyll`）
- 把 `.github/workflows/deploy.yml` 換成 Vercel 部署流程，或改用 Vercel 的 Git 整合
- `NUXT_PUBLIC_SUPABASE_URL`／`NUXT_PUBLIC_SUPABASE_ANON_KEY` 改設在 Vercel 專案環境變數
- 遷移後用 `curl -I` 確認回應標頭裡有 `Content-Security-Policy`

---

## 四、協作慣例（新增資料表／migration）

- 共用資料一律寫成新的 migration 或 seed 並 commit，不要只在本機後台輸入。
- 不修改已 commit／推過遠端的 migration，一律新增：`supabase migration new <name>`；同一次工作中對同一張表的反覆嘗試，在還沒 `db push --remote` 之前可以直接改同一個草稿檔案。
- 套用：`supabase migration up`（保留本機資料），或 `make db-reset`（全部重建，有防呆機制擋住誤觸雲端）。
- 新資料表必須設定 RLS 的公開 SELECT policy，否則前台查詢回傳空陣列且不報錯。
- 新資料表的寫入政策建表時直接寫成 `TO authenticated`。
- 建立不想讓 `anon` 讀到、又繞過 RLS 的物件（view、owner 是 postgres 的物件）時，預設 `GRANT` 會自動開放給 `anon`/`authenticated`，只 `REVOKE FROM PUBLIC` 擋不掉，要明確寫 `REVOKE ... FROM PUBLIC, anon, authenticated`。

---

## 五、待討論事項

1. 內容更新流程：後台改完內容後怎麼觸發重新部署（手動 `workflow_dispatch`、Supabase webhook，或遷移 Vercel 後用 Deploy Hook）。
2. `/photos`、`/dk-time`：補頁面內容，還是先從選單移除。
