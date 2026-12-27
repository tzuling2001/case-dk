# 鈴音知春 · Until the Lilies Bloom

李碩珉（DK/도겸）粉絲典藏站，Nuxt 4 + Supabase。前台為靜態網站（GitHub Pages），後台 `/cms` 走 Supabase 直連（無後端 API）。

本專案統一使用 **Yarn 1（classic）** 管理套件，請勿使用 npm / pnpm / bun，也不要提交 `package-lock.json`。

## Node 版本

建議使用 Node 24.x（開發機目前用 24.24.0）。

## Setup

```bash
yarn install
cp .env.example .env   # 依需求調整，正式網域 / Supabase 連線資訊
```

## 本機資料庫（Supabase）

本機開發需要 Docker 跑 Supabase 服務：

```bash
make db-up      # 啟動本機 Supabase（等同 supabase start）
make db-status  # 看連線資訊（API_URL / ANON_KEY 等）
make db-reset   # 重置並重新套用 supabase/migrations/*，⚠️ 僅限本機，會清空資料
make db-down    # 關閉
```

`.env.example` 裡的 `NUXT_PUBLIC_SUPABASE_*` 預設值對應 `supabase start` 的本機 demo 專案，開發時通常不用改。

### 判斷目前連的是本機還是雲端

1. `grep NUXT_PUBLIC_SUPABASE_URL .env`：`http://127.0.0.1:54321` → 本機；`https://cggobrvtwbqhylbuweag.supabase.co` → 雲端。
2. 瀏覽器 DevTools → Network，篩選 `rest/v1`／`auth/v1`，看 Request URL 的 host。
3. 另開一個不中斷主線 dev server 的暫時 server：
   ```bash
    NUXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 \
    NUXT_PUBLIC_SUPABASE_ANON_KEY=<本機 ANON_KEY，見 make db-status> \
    NUXT_IGNORE_LOCK=1 yarn dev --port 3005
   ```

## Development Server

```bash
yarn dev   # http://localhost:3000
```

## Production

```bash
yarn build      # SSR build（目前未使用）
yarn generate   # 靜態輸出，CI 用這個，產出在 .output/public
yarn preview    # 本機預覽 production build
```

## 部署

`.github/workflows/deploy.yml`：push 到 `deploy/stage` 分支（或手動 `workflow_dispatch`）會 `yarn generate` 並部署到 GitHub Pages。

- Supabase 雲端專案已建立並 link（`cggobrvtwbqhylbuweag`，區域 ap-southeast-2），`supabase/migrations/` 已套用，資料表與資料跟本機一致。
- `/cms` 有登入驗證（Email＋密碼，邀請制，已關閉公開註冊），資料表寫入限 `TO authenticated`，SELECT 公開。
- `deploy.yml` 的 build 步驟已帶入 `NUXT_PUBLIC_SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_ANON_KEY`（GitHub repo Secrets，已設定）。
- 預定改部署到 Vercel（GitHub Pages 不支援自訂 HTTP 回應標頭，CSP 等安全標頭目前在正式站不會生效），見 `docs/261227-project_status.md` 第三節。
- 安全性處理狀態見 `docs/261227-project_status.md`。

## 專案結構重點

- `app/pages/` — 前台頁面（`index.vue` 為首頁，各 section 用 `app/components/Common/*`）；`/cms/**` 為後台，需登入。
- `app/pages/cms/` — 後台管理頁，`app/middleware/cms-auth.global.js` 把關登入狀態：
  - `milestones` 里程碑、`serenade` 小夜曲分類／集數、`covers` 翻唱文案與列表、`live-recaps` 直播回顧、`videos` 首頁影片、`shared` 共用設定（導覽列等）。
- `app/components/Common/MemoriesSection.vue` — 可重用的「標題 + 4 欄卡片格」元件，透過 `table` / `select` / `mapItem` / `titleWords` / `sectionId` props 驅動不同資料來源；目前 `/covers`（Memories）與 `/live-recap`（Live Recap）共用同一顆。
- `app/data/cmsBatchSchemas.js` — CMS 批次匯入功能的欄位規格定義，新增 CMS 資料實體時記得補一筆。
- `supabase/migrations/` — 資料庫 schema／RLS／seed，依時間戳記順序執行；**修改舊資料請新增 migration，不要改已套用過的檔案**。
- `supabase/backups/` — 本機手動備份的 SQL dump，尚未納入版本控制。
- `docs/plans/` — 功能實作計畫記錄（含設計稿對照、決策紀錄），新功能可比照格式補一份方便後續接手。
- `docs/261227-project_status.md` — 專案現況、架構摘要與尚未完成項目。

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.
