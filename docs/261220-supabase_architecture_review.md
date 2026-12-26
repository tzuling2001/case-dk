# Supabase 後台與部署架構盤點

> 建立日期：2026-12-20
> 盤點範圍：`feat/frontend/index` 分支（相對 `master` 多 23 個 commit）
> 目的：整理目前進度與待決定事項，作為兩位開發者討論的依據

## 一、結論摘要

- 目前的方向是 **Nuxt 前台 ＋ Supabase 內容資料庫 ＋ 自製 `/cms` 後台**，資料庫只在本機（`make db-up`，`127.0.0.1:54321`）。
- 後台的**編輯功能大致完成**；**登入與權限已拆除、待重做**；**正式環境（雲端資料庫、部署）尚未開始**。
- 分支目前**不能合回 `master`**：`yarn generate` 失敗，CI 也會在安裝套件時失敗。就算修好，部署後網站也會沒有資料。
- 需要先決定：**部署方式（SSG 或 SSR）** 和 **正式資料放在哪裡**。

---

## 二、目前架構

```
本機 Supabase（Docker）
  ├─ milestones / covers / site_settings 資料表
  ├─ storage bucket（里程碑圖片）
  └─ 自動產生的 REST API
        ▲
        │ supabase-js（useSupabase）
        │
Nuxt
  ├─ 前台：Header / Milestone / MemoriesSection 讀取資料
  └─ /cms 後台：在瀏覽器裡直接讀寫資料庫

部署：GitHub Actions → nuxt generate（SSG）→ GitHub Pages
```

### 前台什麼時候呼叫 Supabase

| 元件 | 頁面 | 資料 | 呼叫方式 | 時機 |
|---|---|---|---|---|
| `Header.vue` | 全站 | `site_settings`（選單） | `useSiteSettings` → `useAsyncData` | build 時 |
| `MemoriesSection.vue` | `/live-recap` | `covers`、`site_settings` | `useAsyncData` | build 時 |
| `Milestone.vue` | `/` | `site_settings`（文案） | `useSiteSettings` → `useAsyncData` | build 時 |
| `Milestone.vue` | `/` | **`milestones`** | **`onMounted`** | **訪客瀏覽器中即時呼叫** |

### 資料共享方式

| 內容 | 存放位置 | 是否透過 git 共享 |
|---|---|---|
| 資料表結構 | `supabase/migrations/*.sql` | ✅ |
| `site_settings`、`covers` 初始資料 | 寫在 migration 裡 | ✅ |
| `milestones` 初始資料 | `supabase/seed.sql`（由 `scripts/generate-milestones-seed.mjs` 從 `app/data/data.js` 產生） | ✅ |
| **在本機 `/cms` 改過的內容** | 各自的本機資料庫 | ❌ |

---

## 三、進度盤點

### ✅ 已完成

| 區塊 | 內容 |
|---|---|
| 資料表 | `milestones`、`covers`、`site_settings`、milestones storage bucket |
| 後台：里程碑 | 列表新增／編輯／刪除（`cms/milestones/list.vue`）、區塊文案（`cms/milestones/index.vue`） |
| 後台：翻唱 | 列表、新增、編輯、刪除（`cms/covers/*`） |
| 後台：共用設定 | 選單、IG 連結等（`cms/shared.vue`） |
| 後台元件 | `CoverForm`、`MilestoneForm`、`DatePicker`、`ImageUploader`、`SubTabs` |
| 前台串接 | Header、Milestone、MemoriesSection |

### ❌ 未完成

| 項目 | 現況 |
|---|---|
| 登入 | `layouts/cms.vue` 的登出按鈕導向 `/cms/login`，但**登入頁不存在**，也沒有 `app/middleware` |
| 寫入權限 | `20261213170000_revert_cms_writes_to_open.sql` 把三張表的寫入改回**任何人可新增／修改／刪除** |
| `SECURITY_TODO.md` | P0-1、P0-2 標示已完成，但已被上述 migration 還原，清單需要更新 |
| 其他安全項目 | `posts` 表允許匿名寫入、URL 欄位未檢查協定、`yarn audit` 103 個漏洞（詳見 `SECURITY_TODO.md`） |
| 正式環境 | 沒有雲端 Supabase；CI 沒有 `NUXT_PUBLIC_SUPABASE_*` |
| 其他內容 | 直播、照片、禮物等仍只在 `app/data/data.js`，前台未使用 |

---

## 四、合回 master 前的阻礙

1. **`yarn generate` 失敗（404）**
   `site_settings` migration 裡的選單指向 `/covers`、`/photos`、`/dk-time`，這三頁不存在，預先產生頁面時會中止。
2. **CI 安裝套件會失敗**
   `deploy.yml` 用的是 `npm ci`，但 `package-lock.json` 最後更新於 11/1，缺少 `gsap`、`@supabase/supabase-js`、`tailwindcss-animate`。另外，`CLAUDE.md` 規定使用 Yarn，跟 CI 不一致。
3. **CI 連不到資料庫**
   沒有設定環境變數時，會預設連 `127.0.0.1:54321`，也就是 CI 主機自己，上面沒有資料庫。部署出去的內容會是空的。
4. **首頁里程碑在瀏覽器裡抓資料**
   `Milestone.vue:130` 在 `onMounted` 呼叫 `loadMilestones()`。部署後訪客的瀏覽器會自己去連 Supabase；HTML 裡也沒有里程碑內容，不利 SEO。
5. **`/cms` 會被一起部署**
   目前只靠 robots／sitemap 排除，沒有存取控制；在 GitHub Pages 上也連不到資料庫，無法使用。

---

## 五、與靜態部署（SSG）不一致之處

| 現象 | 說明 |
|---|---|
| `Milestone.vue` 用 `onMounted` 抓資料 | 預設部署後還能即時連資料庫 |
| `SECURITY_TODO.md` P1-7 用 `routeRules` 設定 CSP 等安全標頭 | GitHub Pages 是靜態主機，無法設定回應標頭，只有 SSR 伺服器部署才有效 |
| 後台改完內容後前台的更新 | SSG 每次改內容都要重新 build，目前沒有觸發機制 |

這些地方看起來比較像預期用 **SSR 伺服器**部署，或尚未考慮靜態部署的限制，需要確認。

---

## 六、方案比較

| 方案 | 說明 | 費用 | 維護成本 | 與現有程式碼 |
|---|---|---|---|---|
| **A. 雲端 Supabase ＋ 自製後台** | 延續目前方向：補登入、RLS，CI 加上環境變數 | 免費方案可用（一週無活動會暫停，可用排程維持運作） | 中：後台、權限、安全都要自己維護 | 沿用最多 |
| **B. Git-based CMS**（Decap、TinaCMS 等） | 後台存檔＝commit JSON／Markdown 到 git，觸發重新部署 | 0 | 低：不需資料庫，有版本紀錄 | 自製 `/cms` 與 Supabase 不再使用 |
| **C. Headless CMS**（Directus、Strapi、Sanity、WordPress headless） | 現成後台＋API；Directus 可直接接既有的 PostgreSQL | 自架需租主機；Sanity 等有免費方案 | 中～高 | 前台讀取邏輯要改 |
| **D. 純靜態** | 資料放 JSON，由開發者直接修改 | 0 | 最低 | 移除後台 |

另外，Supabase 可以用 Docker 自架，但需要長期開機的 VPS，並自行負責備份與升級；自架後得到的仍是資料庫＋API，後台還是要自己做。

---

## 七、待討論事項

1. **部署方式**：維持 GitHub Pages ＋ `nuxt generate`，還是改成 SSR 部署（Vercel、Netlify、Cloudflare 等）？
   → 會影響 `Milestone.vue` 是否要改成 `useAsyncData`、CSP 的做法，以及 CI 怎麼改。
2. **正式資料庫**：要不要開雲端 Supabase 專案？由誰建立、掛在哪個帳號？
3. **內容更新流程**：如果維持 SSG，後台改完內容後怎麼觸發重新部署（手動 `workflow_dispatch`，或 Supabase webhook）？
4. **登入重做**：預計何時完成？完成前 `/cms` 是否先不部署？
5. **分工**：新增資料表（新頁面需要時）的 migration 與對應的 `/cms` 頁面由誰負責？
6. **選單裡的 `/covers`、`/photos`、`/dk-time`**：要補頁面，還是先從 migration 移除？
7. **套件管理**：CI 改用 Yarn（與 `CLAUDE.md` 一致），還是維持 npm 並更新 `package-lock.json`？

---

## 八、新增資料的協作慣例（在方向確定前的暫行做法）

- 要給雙方共用的資料，一律寫成**新的 migration** 或 seed 並 commit，不要只在本機後台輸入。
- 不修改既有的 migration，一律新增：`supabase migration new <name>`。
- 套用：`supabase migration up`（保留本機資料），或 `make db-reset`（全部重建，會清掉本機後台改過的內容）。
- 新資料表必須設定 RLS 的公開 SELECT policy，否則前台查詢會回傳空陣列，而且不會報錯。
- 寫入 policy 等登入重做完成後統一處理。
