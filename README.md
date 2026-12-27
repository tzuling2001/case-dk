# 鈴音知春 · Until the Lilies Bloom

李碩珉（DK/도겸）粉絲典藏站，Nuxt 4 + Supabase。前台為靜態網站（GitHub Pages），後台 `/cms` 走 Supabase 直連（無後端 API）。

本專案統一使用 **Yarn 1（classic）** 管理套件，請勿使用 npm / pnpm / bun，也不要提交 `package-lock.json`。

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

`yarn dev` 連哪個 Supabase 由 `.env` 的 `NUXT_PUBLIC_SUPABASE_URL` 決定，`.env` 不會進 git，每台機器／每次都可能不一樣，不能只憑印象判斷：

1. **看 `.env`**：
   ```bash
   grep NUXT_PUBLIC_SUPABASE_URL .env
   ```
   - `http://127.0.0.1:54321` → 本機
   - `https://cggobrvtwbqhylbuweag.supabase.co` → 雲端（production）

2. **瀏覽器 DevTools → Network**：篩選 `rest/v1` 或 `auth/v1` 的請求，看 Request URL 的 host 是 `127.0.0.1:54321` 還是 `cggobrvtwbqhylbuweag.supabase.co`。這個方式比看 `.env` 準，因為 `.env` 改了之後要重啟 dev server 才會生效，Network 面板看到的是「實際連去哪」。

3. 若要在不動到主線 dev server 的情況下，另外開一個指向本機（或指向雲端）的暫時 server 測試：
   ```bash
   NUXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 \
   NUXT_PUBLIC_SUPABASE_ANON_KEY=<本機 ANON_KEY，見 make db-status> \
   NUXT_IGNORE_LOCK=1 yarn dev --port 3005
   ```
   `NUXT_IGNORE_LOCK=1` 是因為 Nuxt 偵測到同目錄已有一個 dev server 在跑會拒絕啟動第二個，這樣可以在不中斷主線 server 的情況下另開一個測試用的。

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

`.github/workflows/deploy.yml`：push 到 `master` 會自動 `yarn generate` 並部署到 GitHub Pages。

**⚠️ 目前狀態**：

- Supabase 雲端專案已建立並 link（`cggobrvtwbqhylbuweag`，區域 ap-southeast-2），`supabase/migrations/` 全部已套用上去，資料表與資料跟本機一致。
- `/cms` 已有登入驗證（Email＋密碼，邀請制，已關閉公開註冊），資料表寫入政策已限定登入者（`TO authenticated`），SELECT 維持公開。
- 但 `deploy.yml` 的 build 步驟**還沒有**帶入 `NUXT_PUBLIC_SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_ANON_KEY`，`nuxt.config.ts` 預設值會 fallback 回本機 `127.0.0.1:54321`。也就是說：**現在就算 push 到 master 觸發部署，正式網站還是連不到雲端資料庫**。
- 要完成上線還差：
  1. GitHub repo → Settings → Secrets and variables → Actions，新增 `NUXT_PUBLIC_SUPABASE_URL`、`NUXT_PUBLIC_SUPABASE_ANON_KEY`（去 Supabase dashboard 拿 anon/publishable key，**不要用 service_role**）。
  2. 修改 `deploy.yml` 的 build step，把這兩個 secrets 以 env 帶入 `yarn generate`。
  3. 其餘安全性待辦見 `SECURITY_TODO.md`。

## 專案結構重點

- `app/pages/` — 前台頁面（`index.vue` 為首頁，各 section 用 `app/components/Common/*`）；`/cms/**` 為後台，需登入。
- `app/pages/cms/` — 後台管理頁，`app/middleware/cms-auth.global.js` 把關登入狀態：
  - `milestones` 里程碑、`serenade` 小夜曲分類／集數、`covers` 翻唱文案與列表、`live-recaps` 直播回顧、`videos` 首頁影片、`shared` 共用設定（導覽列等）。
- `app/components/Common/MemoriesSection.vue` — 可重用的「標題 + 4 欄卡片格」元件，透過 `table` / `select` / `mapItem` / `titleWords` / `sectionId` props 驅動不同資料來源；目前 `/covers`（Memories）與 `/live-recap`（Live Recap）共用同一顆。
- `app/data/cmsBatchSchemas.js` — CMS 批次匯入功能的欄位規格定義，新增 CMS 資料實體時記得補一筆。
- `supabase/migrations/` — 資料庫 schema／RLS／seed，依時間戳記順序執行；**修改舊資料請新增 migration，不要改已套用過的檔案**。
- `supabase/backups/` — 本機手動備份的 SQL dump，未進版本庫（`.gitignore`）。
- `docs/plans/` — 功能實作計畫記錄（含設計稿對照、決策紀錄），新功能可比照格式補一份方便後續接手。
- `SECURITY_TODO.md` — 已知安全性待辦清單與目前狀態，上線前必讀。

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.
