# 首頁 Hero Section 實作計畫

## 使用者故事

- 我是網站訪客，可以一進首頁就看到滿版的主視覺與「Until the Lilies Bloom」標題，立刻知道這是 DK（李碩珉）的粉絲典藏站。
- 我是網站訪客，可以往下捲動時看到主視覺從滿版縮成置中的影像卡片、背景轉白，接著一張張影像往上捲過，作為進入典藏內容的開場。
- 我是網站訪客，可以在卡片捲完後看到鈴蘭放大成滿版，並看到持續跳動的時間計數。
- 我是網站訪客，可以點「Scroll」按鈕直接捲到下一個 section。
- 我是設定「減少動態效果」的網站訪客，可以不經過捲動動畫就看到完整、可讀的 Hero 內容。
- 我是內容維護者，可以只改 JSON 就更換 Hero 的文字與影像，不必改元件程式。

## 背景

### 設計稿

Figma `001 (Copy)` → 頁面「給TZ」，三個 1163×756 的 frame 是同一個 section 的捲動狀態：

| 狀態 | Node | 畫面 |
|---|---|---|
| 1 初始 | `25:76` | 滿版影像（1163×801，超出 frame）＋ `rgba(45,45,45,.34)` darken 遮罩，全部文字白色 |
| 2 縮小 | `25:1129` | 背景轉白；影像縮成 542×373 卡片（left 373 / top 189）；下方第二張 539×371（top 590，間距 28）；文字轉黑；標題左側出現 4×4 黑點（left 29 / top 410） |
| 3 捲動 | `25:1237` | 兩張卡片一起上移 345px（189→-156、590→245），其他元素固定 |
| 4 結束 | `25:117` | 最後一張卡片（鈴蘭）放大成滿版（1163×801）＋ `#2D2D2D` 68% darken 遮罩；標題、底線、Scroll 按鈕、左側黑點消失；中央出現時間計數，文字轉回白色 |

狀態 4 的時間計數（置中，寬約 618）：

- 上排：`17`（128px、Regular）＋ 右側 `mon.`（64px、Light），基線錯開。
- 中間 1px 白線（618 寬，top 386）。
- 下排：`532 Days 333 hrs. 333 sec.`，數字 64px、單位 40px（Light）。實作改為 `min.`（見設計決策 6）。
- 底部 `Dokyeom Archive`、`1997.02.18` 保留。

狀態 1 的版面（以 1163 寬為準）：

- 標題 `Until the Lilies`（左，left 57 / top 385）與 `Bloom`（右，右緣對齊 57px 內距），40px、Helvetica Neue Light；下方各有 1px 白線（寬 232 / 106，top 445）。
- 底部列：左 `Dokyeom Archive`（14px，top 681）、中 `Scroll` 膠囊按鈕（123×37、圓角 47、1px 邊框、24px 字，top 670）＋下方 17×5 箭頭（top 724）、右 `1997.02.18`（14px，top 685）。
- 頂部的站名／主選單／IG 已由既有 `CommonHeader`（layout 內、`fixed` + `mix-blend-difference`）負責，不在本 section 內。

設計稿沒有 Figma variables，也沒有手機／平板版 frame。

### 素材

| Figma asset | 用途 | 處理 |
|---|---|---|
| `public/assets/hero/bg-video.mp4` ✅ | 狀態 1 滿版背景、狀態 2 上方卡片（同一個 `<video>` 縮小） | 已完成，見下方「影片」 |
| `public/assets/hero/bg-video-poster.jpg` ✅ | 影片的 `poster`（載入前、reduced motion 時顯示） | 壓縮後影片的第一格，854×480、12KB；取代 Figma 的 `7cfba.png` |
| `00f2e.png`（截圖 下午4.02.23 2，鈴蘭） | 狀態 2／3 下方卡片 | 同上 |
| Vector 1／2（標題底線）、Vector 3（Scroll 箭頭）、Vector 4（計數分隔線） | 裝飾線、箭頭 | 下載 SVG，保留原始 width／height |

#### 影片（2026-11-09 已處理）

- 原檔：`~/Movies/case-dk/01-bg-video-original.mp4`，854×480、30fps、HEVC、1:54.7、34MB，音軌幾乎無聲。
- 輸出：H.264 High、854×480、**24fps**、two-pass 平均 800 kbps（maxrate 1200k）、移除音軌、`faststart`（moov 在 mdat 前）→ **11.4MB**，保留完整長度（使用者選方案 C）。
- 畫質：與原檔逐格比對 SSIM 0.990，肉眼看不出差異。
- 原檔只有 480p，不放大；滿版時由瀏覽器縮放，搭配 34% 遮罩。

- Figma asset URL 7 天後失效，實作當下用 `get_design_context` 重新取得再 `curl -L` 下載。
- `app/assets/image/hero.svg`、`hero-1.svg`、`hero-2.svg` 是三個 frame 的整張匯出（文字已轉 path、內嵌點陣圖，單檔 400KB～1.2MB），無法用於實作。
- `public/assets/hero-poster.jpg` 是舊版的舞台影片截圖，與設計稿影像不同，不沿用。

### 專案現況

- 新寫法：Vue SFC（`<script setup>`）＋ Tailwind，資料放 JSON（參考 `components/Common/Header.vue` ＋ `assets/data/global.json`）。
- `pages/index.vue` 目前引用尚不存在的 `<CommonTimeLineSection />`。
- 舊版 `components/site/SiteHero.vue`、`SiteEffects.vue`、`scripts/experience.js` 未被引用，本次不沿用。
- 專案未安裝動畫套件。

## 設計決策

0. **已確認的方向（2026-11-09）**
   - 背景用自行上傳的影片（self-hosted `<video>`），不用 YouTube。
   - 字型用系統 Helvetica Neue 字型堆疊：`"Helvetica Neue", Helvetica, Arial, sans-serif`，weight 300。
   - 卡片列先照設計稿放 2 張（影片卡片＋鈴蘭），內容放 JSON，之後可自行增減。
   - 卡片列捲完後，**最後一張卡片放大成滿版背景**，進入狀態 4（時間計數）。
   - 手機／平板由實作者提案：等比例縮小、標題改成上下兩行、縮短捲動距離，實作後截圖給使用者確認。
1. **背景影片**：`<video muted loop playsinline preload="metadata" poster="…">`，不加 `autoplay`，由元件呼叫 `play()`／`pause()`。
   - 狀態 1 是滿版背景，Phase A 中同一個元素縮成上方卡片，不另外放一張圖。
   - `prefers-reduced-motion` 時不自動播放，只顯示 poster。
   - section 離開視窗（`useScrollProgress` 的 `inView`）或被最後一張卡片完全蓋住時暫停播放，節省效能。
2. **捲動動畫用 sticky ＋ 捲動進度，不另裝套件**：外層 section 拉高（例如 `300vh`），內層 `sticky top-0 h-svh`（不用 `h-screen`：iOS Safari 的 100vh 是網址列收起時的高度，網址列展開時底部列會被擋住；也不用 `h-dvh`：捲動時網址列收合會讓高度變動、卡片跟著跳）。卡片包在 `z-0` 容器內，卡片數量再多也不會蓋過文字層。捲動進度由一個 composable 計算成 0～1，再由純函式換算成各元素的 style。
   - Phase A（約 0 → 0.3）：影片從滿版縮成卡片、遮罩淡出、背景轉白。
   - Phase B（約 0.3 → 0.6）：卡片列往上捲，最後一張停在畫面中央。
   - Phase C（約 0.6 → 0.9）：最後一張卡片放大成滿版、68% 遮罩淡入；標題、底線、Scroll 按鈕、黑點淡出；時間計數淡入。
   - 0.9 → 1：停留在狀態 4，讓計數完整顯示一段捲動距離後才放開 sticky。
   - 外層高度約 `400vh`，分段比例實作時依手感微調。
3. ~~**文字顏色交給 `mix-blend-difference`**~~ → **實作時改為 `filter: invert(ink)`**：difference 會把壓在亮色散景上的白字反成暗色，和設計稿不符。改成文字層一律畫白色，依進度 `ink = shrink × (1 − expand)` 反白（含白色 SVG），Header 仍維持 difference。
   原方案：：白字在暗影像上維持亮色、在白底上自動變黑，與既有 `CommonHeader` 同一個手法，不必另外補 JS 切換顏色。
4. **版面不用絕對座標**：用 flex／grid 加上以 1163 為基準換算的 `clamp()` 間距，寬螢幕仍維持左右 57px 內距的比例。
5. **純函式與副作用分離**：`clamp`、`mapRange`、`heroFrame(progress)` 等換算為純函式；`scroll`／`resize` 監聽集中在 composable，並在 `onBeforeUnmount` 清除。
6. **時間計數（退伍倒數）**：
   - 目標時間：`2028-03-07T00:00:00+09:00`（KST），依據 `app/data/data.js` 的「預計於 2028 年 3 月 7 日退伍」，放進 `home.json`。
   - 上排 `mon.`：到目標時間的**總月數**，以 KST 的日曆月計算並無條件捨去。
   - 下排 `Days`：**總天數**，無條件捨去；`hrs.`：扣掉天數後剩餘的小時（0～23）；`min.`：扣掉小時後剩餘的分鐘（0～59），無條件捨去取整數，不顯示秒。
   - （2026-11-29 變更）原本最後一格是 `sec.`（扣掉小時後的秒數 0～3599），改為倒數到分鐘。
   - 時間到了之後全部顯示 0，不出現負數。
   - 驗證基準：2026-11-09 00:00 KST 時，應為 15 mon.／484 Days 0 hrs. 0 min.；再早 3 小時 59 分 59 秒時，應為 484 Days 3 hrs. 59 min.。
   - 純函式 `diffParts(from, to)` 回傳 `{ months, days, hours, minutes }`。
   - composable `useNow(intervalMs)` 每秒更新目前時間，元件卸載時清除 timer（顯示到分鐘仍每秒檢查，跨分鐘時才不會延遲最多一分鐘）。
   - SSR／靜態產生時先輸出以 build 時間計算的值，hydrate 後再開始跳動。數字用 `tabular-nums`，避免寬度抖動。
   - 數字區塊 `aria-hidden`，另用一段 `sr-only` 文字描述，避免螢幕閱讀器反覆朗讀。
   - 元件以「剩餘分鐘數」為依據重算倒數，分鐘數沒變時不重繪。

7. **（實作時新增）直向堆疊、橫向左右排**：
   - 直向畫面（手機、平板直拿）用堆疊版型：卡片垂直置中（左右內距手機 24px；md 以上 4.9%，與 Header、標題、底部列對齊），`Until the Lilies` 在卡片上方、`Bloom` 在下方；下一張卡片從視窗底部外開始，Phase B 才捲進來。卡片高度以上下標題的位置為上限（各留 16px）。
   - 橫向畫面一律用設計稿的左右排法（標題在 51% 高度左右兩側），寬度不到 768 的手機橫拿（例如 667×375、740×360）也一樣：上下堆疊在 375px 高的畫面放不下四層，`Bloom` 會和底部列重疊。卡片寬度以兩段標題之間的空間為上限（各留 16px），高度以底部列頂端為上限。
   - JS 用 `useMediaQuery(STACKED_LAYOUT_QUERY)`（`(orientation: portrait)`），CSS 用 `landscape:`，兩邊都交給 media query 判斷（正方形視窗在 CSS 算直向）。
   - 標題與底部列的位置由元件量測（`offsetTop`／`offsetLeft`，舞台尺寸或版型改變時重量）後傳給 `heroLayout`，不在 JS 重抄 CSS 的字級與百分比。
8. **（2026-11-29 新增）寬螢幕卡片尺寸**：桌面版卡片平常跟寬度等比縮放；畫面太扁（例如 21:9、視窗被壓矮）時改限制高度，讓捲到最後一張時卡片下緣不超過底部列（設計稿 Scroll 按鈕頂端 670／756）。水平中心維持設計稿比例（644／1163），與標題的相對位置不變。1280×800 不受影響，1920×1080 縮小約 1.4%。
9. **（實作時新增）Header 對齊**：左右內距改成 4.9vw、主選單起點 14.96vw（= 57／231 ÷ 1163），與 Hero 等比縮放、左緣對齊。

## 實作狀態（2026-11-09）

已完成並在 1280×832、834×1194（iPad Pro 11）、393×659（iPhone 15）驗證四個狀態，`npm run generate` 通過。

## 實作步驟

1. **準備素材**
   - ~~影片與 poster~~：已完成。
   - 重新呼叫 `get_design_context`（node `25:1129`、`25:117`），把鈴蘭點陣圖與四個 SVG 下載到 `public/assets/hero/`，例如 `lilies.png`、`underline-left.svg`、`underline-right.svg`、`scroll-arrow.svg`、`countdown-divider.svg`。
   - 點陣圖視尺寸轉成 WebP 或壓縮。
2. **Hero 內容資料**：新增 `app/assets/data/home.json` 的 `hero` 區塊，放標題兩段、`Dokyeom Archive`、生日 `1997.02.18`、Scroll 文字、影片（`src`、`poster`）與卡片影像清單（`src`、`alt`）。
3. **純函式**：新增 `app/utils/motion.js`（`clamp`、`segment`、`lerp`、`easeInOutCubic`、`lerpRect`、`fadeStyle`、`rectStyle`）與 `app/utils/hero.js`（`heroLayout`、`heroFrame`）。Nuxt 會自動匯入 `utils/`。
4. **Composable**：新增 `app/composables/useScrollProgress.js`。
   - 傳入 section ref，回傳 `progress`、`inView`（readonly ref）。
   - 監聽 `scroll`／`resize`（passive），用 `requestAnimationFrame` 節流，卸載時移除監聽。
   - `prefers-reduced-motion: reduce` 由元件處理：progress 只在 0 與 1 之間切換。
5. **元件**：新增 `app/components/Common/HeroSection.vue`，對應 `<CommonHeroSection>`，命名沿用 `CommonTimeLineSection` 的慣例。
   - 結構：`<section id="home">` → sticky 容器 → 背景影像層、遮罩層、卡片列、標題列（`<h1>` 內含 `Until the Lilies` / `Bloom` 兩個 span）、底部列。
   - 從 `progress` 算出：影片容器的 `inset`／尺寸（或 `clip-path`）、遮罩透明度、背景色、卡片列的 `translateY`、最後一張卡片放大成滿版的 `clip-path`、標題群與計數的透明度、左側黑點的透明度。
   - 時間計數拆成子元件 `Common/HeroCountdown.vue`，只接收 props（`diffParts()` 算好的 `parts`、`label`、`dividerSrc`），本身不含副作用。
   - 只動 `transform`、`opacity`、`clip-path`，避免 layout thrashing。
   - `Scroll` 是 `<button>`，點擊後 `scrollTo` 到 section 底部（下一個 section 起點）；reduced motion 時改用 `behavior: 'auto'`。
6. **頁面**：`pages/index.vue` 在 `<CommonTimeLineSection />` 之前加入 `<CommonHeroSection />`。`CommonTimeLineSection` 還不存在，是否先移除或保留由使用者決定（見待確認）。
7. **字型與樣式**：依待確認的結論，在 `tailwind.config.js` 的 `theme.extend` 加入字型與色票，不寫行內 style。

## 驗證

- 用另一個 port 跑 dev：`npx nuxt dev --port 3001`（3000 保留給使用者）。
- `playwright`（桌面 1280）：截圖狀態 1，與 Figma `25:76` 比對；捲到 Phase A 結束、Phase B 中段、Phase C 結束各截一張，分別與 `25:1129`、`25:1237`、`25:117` 比對。
- 時間計數：用固定的「目前時間」測試 `diffParts` 的換算結果，並確認頁面上的數字每秒更新。
- `playwright-tablet`（834）、`playwright-mobile`（375）：確認沒有水平捲軸、文字不重疊、底部列不被裁切。
- 開啟 `prefers-reduced-motion` 模擬：內容完整、沒有動畫。
- 鍵盤操作：Tab 能聚焦到 Scroll 按鈕，focus 外框可見。
- 檢查 console 沒有錯誤，所有影像都是本地路徑，沒有 Figma 暫時網址。
- `npm run generate` 成功。

## 待確認

1. ~~**影片檔**~~：已壓縮並放入 `public/assets/hero/`，見「素材 → 影片」。
2. ~~**Phase B 之後**~~：已確認，最後一張卡片放大成滿版，進入狀態 4（`25:117`）。
3. ~~**時間計數的規則**~~：已確認，見設計決策 6。
4. **隱藏元素**：狀態 2／3 有白色的 `Serenade` 文字與白色小點（left 61 / top 492），在白底上看不到。是刪掉的殘留，還是之後會出現的元素？左側黑點（left 29 / top 410）代表什麼？
5. ~~**Header 差異**~~：已調整，見設計決策 9。原問題：Figma 主選單從 x 231 左側開始排、比站名低 17px；現有 `CommonHeader` 是置中排列。這次要一起調整嗎？
6. ~~**`<CommonTimeLineSection />`**~~：已在 `index.vue` 先註解保留。原問題：元件還不存在，要先從 `index.vue` 移除，還是保留給下一個 section？
7. **舊的 hero SVG**：`app/assets/image/hero*.svg` 是否刪除？
