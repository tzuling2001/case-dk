# 直播回顧（Live Recap）資料串接紀錄

> 這份不是事先規劃的實作計畫，是事後補的紀錄，方便接手的人知道來龍去脈。沒有對應的 Figma 設計稿。

## 背景

來源資料是 `weverse_vlive.csv`（Weverse／V LIVE 直播列表匯出），欄位為 `Icon, Name, Date, Tag, Members`，112 筆、時間跨 2015～2025。CMS 已有的 `covers`（翻唱）架構被拿來當範本：同樣是「日期＋標題＋分類文字＋備註」的清單型資料。

## 決策

1. **欄位**：新建 `live_recaps` 資料表，欄位對應 CSV 的 `name / date / tag / members`。**不含 icon**——CSV 的 Icon 欄位一開始有照搬進來，後來確認用不到就整個拿掉（`name`、`date`、`tag`、`members` 四欄即可）。
2. **CMS 後台**：比照 `covers` 的「單頁列表＋新增收合區塊＋側邊編輯面板」模式，開 `app/components/Cms/LiveRecapForm.vue` 與 `app/pages/cms/live-recaps/index.vue`，`layouts/cms.vue` 加一條導覽。
3. **前台顯示**：一開始另外寫了一個 `LiveRecapSection.vue`，照抄 `MemoriesSection.vue` 的版面（4 欄卡片格）。後來確認「版面跟 covers 完全一樣，只是欄位值不同」，改成把 `MemoriesSection.vue` 參數化（新增 `table` / `select` / `mapItem` / `titleWords` / `sectionId` props），`LiveRecapSection.vue` 整個刪掉，`/live-recap` 頁面改成帶 props 呼叫同一顆元件。
4. **沒有縮圖**：`live_recaps` 沒有圖片欄位，`mapItem` 回傳 `image: ''`，元件裡圖片改成 `v-if="item.image"` 才渲染，沒資料時卡片的圖片區塊就是空白的灰底（`bg-neutral-200`），等之後補縮圖資料再自然顯示出來，不用改元件。
5. **Seed 資料**：CSV 用 Python `csv` 模組轉成 SQL `INSERT`（注意單引號要 doubled escape），寫成兩個 migration：`20261221040000_create_live_recaps_table.sql`（建表＋RLS，政策比照 covers 全開，之後要收緊請參考 `SECURITY_TODO.md`）、`20261221040100_seed_live_recaps_data.sql`（112 筆 INSERT）。

## 驗證方式

- 本機 `supabase start` 後跑過 migration，REST API 直接 query 確認筆數（112 筆）與內容（emoji、中英韓混排、單引號轉義）正確。
- `yarn dev` 起本機伺服器，瀏覽器實際打開 `/cms/live-recaps`（列表、搜尋、新增/編輯側邊欄）與 `/live-recap`（前台卡片格）截圖確認。
- 推上雲端 production 後，用 anon key 直接打 REST API 確認遠端筆數跟本機一致。

## 之後要做的（如果有人接手）

- 補縮圖資料（目前 CSV 沒有圖片來源，若要補可能得去 Weverse/V LIVE 原始連結抓封面）。
- 考慮要不要讓 `tag` 有固定分類（目前是自由文字，CSV 原始值有 `solo`、`team`、`bss`、`seventeen` 等，也有複合值如 `"solo; team"`）。
- RLS 政策沿用 covers 的全開模式，上線前請一併處理（`SECURITY_TODO.md` P0-2）。
