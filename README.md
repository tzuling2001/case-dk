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

**⚠️ 目前狀態（2026-12-21）**：

- Supabase 雲端專案已建立並 link（`cggobrvtwbqhylbuweag`，區域 ap-southeast-2），`supabase/migrations/` 全部已套用上去，資料表與 seed 資料跟本機一致。
- 但 `deploy.yml` 的 build 步驟**還沒有**帶入 `NUXT_PUBLIC_SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_ANON_KEY`，`nuxt.config.ts` 預設值會 fallback 回本機 `127.0.0.1:54321`。也就是說：**現在就算 push 到 master 觸發部署，正式網站還是連不到雲端資料庫**。
- 要完成上線還差：
  1. GitHub repo → Settings → Secrets and variables → Actions，新增 `NUXT_PUBLIC_SUPABASE_URL`、`NUXT_PUBLIC_SUPABASE_ANON_KEY`（去 Supabase dashboard 或 `supabase projects api-keys --project-ref cggobrvtwbqhylbuweag` 拿 anon/publishable key，**不要用 service_role**）。
  2. 修改 `deploy.yml` 的 build step，把這兩個 secrets 以 env 帶入 `yarn generate`。
  3. （可選）處理 `SECURITY_TODO.md` 的 P0 項目——目前 `/cms` 沒有登入驗證，資料表寫入政策對 anon 全開，正式上線前建議至少把 P0-1、P0-2 做掉。

## 專案結構重點

- `app/pages/` — 前台頁面（`index.vue` 為首頁，各 section 用 `app/components/Common/*`）；`/cms/**` 為後台。
- `app/pages/cms/` — 後台管理頁，無登入驗證（見上）：
  - `milestones` 里程碑、`serenade` 小夜曲分類／集數、`covers` 翻唱文案與列表、`live-recaps` 直播回顧、`shared` 共用設定（導覽列等）。
- `app/components/Common/MemoriesSection.vue` — 可重用的「標題 + 4 欄卡片格」元件，透過 `table` / `select` / `mapItem` / `titleWords` / `sectionId` props 驅動不同資料來源；目前 `/covers`（Memories）與 `/live-recap`（Live Recap）共用同一顆。
- `app/data/` — 舊版（`/old` 靜態頁）用的寫死資料，新功能請走 Supabase，不要再往這裡加。
- `supabase/migrations/` — 資料庫 schema／seed，依時間戳記順序執行；**修改舊資料請新增 migration，不要改已套用過的檔案**。
- `supabase/backups/` — 本機手動備份的 SQL dump，未進版本庫（`.gitignore`）。
- `docs/plans/` — 功能實作計畫記錄（含設計稿對照、決策紀錄），新功能可比照格式補一份方便後續接手。
- `SECURITY_TODO.md` — 已知安全性待辦清單與目前狀態，上線前必讀。

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.
