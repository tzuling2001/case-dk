# 首頁背景影片（三支）

## 使用者故事

- 我是**網站訪客**，可以在首頁 Hero、Hero 最後一張卡片和小夜曲區塊看到流暢循環的背景影片，而且頁面不會因為影片太大而載入很慢。
- 我是**前端開發者**，可以在 `app/assets/data/home.json` 設定每支影片的 WebM／MP4 與封面，不用改元件。

## 背景

- 影片固定由前台設定，不經過 Supabase 後台。
- 影片檔放在 `public/`，跟著部署到 GitHub Pages。
- 原始檔：`~/Downloads/case-dk-index-video/`（1、2、4 影片背景.mp4）。

| # | 位置 | 原始規格 | 循環處理 |
|---|---|---|---|
| 1 | Hero 滿版 | HEVC 854×480、115 秒、34 MB | 維持完整長度 |
| 2 | Hero 最後一張卡片（取代 `lilies.jpg`） | H.264 1080p、10 秒、4.9 MB | 單段 10 秒，開頭 1 秒從黑淡入、最後 1 秒淡出到黑再重播；封面取淡入完成的畫面 |
| 4 | 小夜曲區塊背景（取代 `shrenade-bg.webp`） | HEVC 2614×1440、13.7 秒、7.9 MB | 縮成 1920 寬，結尾 1 秒淡入開頭 |

## 實作步驟

1. **轉檔**（原始檔 → 移除音軌）
   - 每支輸出 H.264 MP4（CRF 28、`faststart`）＋ VP9 WebM（兩段式壓縮），並從第一格截取封面 JPG。
   - 相同畫質下，WebM 比 MP4 小約 18～35%。
2. **共用元件 `CommonBackgroundVideo`**
   - 用 `<source>` 依序提供 WebM、MP4，瀏覽器不支援 WebM 時自動改用 MP4。
   - 靜音、循環、`playsinline`、`aria-hidden`；由父元件透過 `playing` 控制播放與暫停。
3. **Hero**：滿版影片與卡片影片改用共用元件；JSON 的影片欄位改成 `{ webm, mp4, poster }`。
4. **小夜曲**（已合併 `feat/frontend/index` 的新版百葉窗：嵌在 `#serenade` 內，clip-path＋可設定捲動區間）
   - 百葉窗（`SectionBlind`）改用影片第一格的封面圖。
   - 影片放在百葉窗同一個 sticky 圖層、疊在橫條上方；serenade 頂端碰到視窗頂端（百葉窗關滿）才顯示並播放，在那之前透明且停在第一格，切換時看不出接縫。
   - serenade 進入畫面才開始預載；離開時暫停並回到第一格。
   - 修正 `Milestone.vue`：`chromeHeight` 改變後等畫面套用再 `ScrollTrigger.refresh()`，避免所有捲動觸發點偏移 chrome 高度（約 242px）。
5. **驗證**：桌面、平板、手機實測播放、循環、暫停，以及百葉窗銜接；最後執行 `yarn generate`。
