# 首頁背景影片改由後台管理（Supabase Storage）

## 使用者故事

- 我是**網站管理者**，可以在後台 `/cms/videos` 上傳或更換首頁三支背景影片（Hero 滿版、Hero 最後一張卡片、小夜曲背景）的 MP4、WebM 與封面圖，不用請工程師改程式。
- 我是**網站訪客**，可以在首頁看到流暢循環的背景影片；後台還沒設定影片時，看到的是封面靜態畫面，版面不會壞。
- 我是**前端開發者**，可以不把大型影片檔放進 git repo，部署也不用帶著影片。

## 背景

- 延續 `261220-home_background_videos.md`：影片元件 `CommonBackgroundVideo`、三個播放位置與播放時機都不變，只改「影片從哪裡來」。
- 前台在 build 時讀 Supabase（SSG，`useSiteSettings` → `useAsyncData`），所以**後台換完影片要重新部署**（GitHub Actions → deploy → Run workflow）前台才會更新，跟 Header、Milestone 文案一致。
- 決定事項：
  | 項目 | 決定 |
  |---|---|
  | 儲存位置 | 新的公開 bucket `videos` |
  | 格式 | MP4 必填、WebM 選填（有的話瀏覽器優先載入） |
  | 封面圖 | 後台一起上傳到 `videos` bucket；沒上傳時用 `public/` 的預設封面 |
  | 後台沒設定影片 | 只顯示封面圖 |
  | `public/` 的影片檔 | 移出 repo（搬到 `~/Downloads/case-dk-index-video/converted/` 供上傳） |
  | 更新時機 | 重新部署才更新 |

## 資料格式

`site_settings` 新增 key `home_videos`：

```json
{
  "hero":     { "mp4": "https://…/videos/hero/…mp4", "webm": "", "poster": "" },
  "heroCard": { "mp4": "", "webm": "", "poster": "" },
  "serenade": { "mp4": "", "webm": "", "poster": "" }
}
```

欄位存 Supabase 的 public URL（跟 `CmsImageUploader` 一致）；空字串＝沒設定。

## 實作步驟

1. **Migration** `20261224010000_create_videos_storage_bucket.sql`：建立公開 bucket `videos`（單檔上限 50 MB，只收 mp4／webm／jpeg／png／webp），policy 沿用既有 bucket 的開放寫入（登入重做時統一收緊）。
2. **`utils/url.js`**：`withBase` 遇到完整網址（`https://…`）直接回傳，讓 public 路徑與 Supabase 網址共用同一個 `asset()`。
3. **`utils/homeVideos.js`**（純函式）：三個影片位置的定義，以及 `resolveVideo(defaults, override)`：後台有填的欄位覆蓋 `home.json` 的預設值。
4. **`composables/useHomeVideos.js`**：讀 `site_settings.home_videos`，回傳 `{ hero, heroCard, serenade }` 三個 computed 結果。
5. **`home.json`**：移除影片路徑，只留預設封面；卡片加上 `slot: "heroCard"` 對應後台位置。
6. **`CommonBackgroundVideo`**：`mp4` 改為選填，沒有 mp4 時改畫封面圖。
7. **Hero／首頁**：改用 `useHomeVideos()`；小夜曲百葉窗用解析後的 poster。
8. **後台**
   - `CmsVideoUploader`：上傳影片到 `videos` bucket，可預覽、移除。
   - `/cms/videos` 頁面：三個位置各有 MP4、WebM、封面三個欄位，儲存寫入 `site_settings.home_videos`；頁面上提醒「儲存後要重新部署前台才會更新」。
   - `layouts/cms.vue` 選單加「首頁影片」。
9. **影片檔**：`public/assets/hero/{bg-video,lilies}.{mp4,webm}`、`public/assets/serenade/bg-video.{mp4,webm}` 搬出 repo。
10. **驗證**：本機 Supabase 套用 migration → 後台上傳三支影片 → 首頁三種寬度確認播放與百葉窗銜接；未設定時只顯示封面；`yarn generate` 成功。
11. **雲端**：確認後 `supabase db push` 套用 migration，再到正式後台上傳影片、手動觸發部署。

## 進度（2026-12-26）

- 1～9 完成。分支已 rebase 到 `origin/deploy/stage`（補上協作者 12/23 的 8 支 migration）。
- 改為直接用線上 Supabase 驗證（只新增 bucket，不影響現行網站）：
  - `db push` 套用 `20261224010000_create_videos_storage_bucket.sql`。
  - 新增 `20261226010000_drop_videos_bucket_select_policy.sql` 並 push：public bucket 讀檔不需要 SELECT，留著會讓 anon 用 `list()` 列出全部檔名（Security Advisor 警告）。驗證後 `list()` 回傳 0 筆、公開網址仍 206。
  - 未設定時只顯示三張預設封面 ✅
  - 線上後台上傳三個位置的 MP4＋WebM 並儲存（封面沿用 `public/` 預設）✅
  - 1280／834／375 播放時機、百葉窗關滿才切換影片、往回捲歸零 ✅
  - `yarn generate`（線上環境變數）成功，HTML 內含六個影片網址 ✅
- 剩下：commit、推 `deploy/stage`、手動觸發部署。

## 後續待辦（不在本計畫範圍）

- **登入＋寫入權限**：7 張表與 5 個 bucket 的寫入 policy 都是 `true`（anon 可新增／修改／刪除）。登入重做時改為 `authenticated` + `is_admin()`，storage policy 合併成 INSERT／UPDATE／DELETE 各一條；`SECURITY_TODO.md` 第 1、2 項的打勾與線上現況不符，需更正。
- 其餘 4 個 bucket（milestones、serenade、covers、live-recaps）同樣有公開 SELECT policy，待與協作者確認後一併移除。
- `YearGrid.vue` 在手機寬度撐出橫向溢出（版面寬 650px），使小夜曲百葉窗與影片的 sticky 位置下移約 216px。
- 後台「更換／移除」影片不會刪除 bucket 內的舊檔。
