# 首頁 Serenade（소야곡）手風琴 Section 實作計畫

> **2026-12-13 更新**：首頁改用 tz 版的 `CommonSerenadeSection`（疊卡片＋內嵌影片）。本計畫的實作改名為 `app/components/Common/SerenadeAccordion.vue`（`<CommonSerenadeAccordion>`），保留未引用；`home.json` 的 `serenade`、`utils/serenade.js`、`public/assets/serenade/` 一併保留。

## 使用者故事

- 我是網站訪客，可以在 Hero 之後看到 DxS《소야곡》的內容分類（Ordinary Notes、Music Videos、ON STAGE Behind、Villains BBOODO）。
- 我是網站訪客，可以點分類展開該分類的集數清單，再點一次收合；一次只展開一個分類。
- 我是網站訪客（桌面），可以把滑鼠移到某一集上，在右側看到那一集的縮圖。
- 我是網站訪客，可以點某一集，在新分頁開啟影片。
- 我是用鍵盤瀏覽的網站訪客，可以用 Tab 移到分類與集數，Enter 展開／開啟，聚焦集數時右側縮圖一樣會切換。
- 我是內容維護者，可以在 `data.js` 的 `serenade` 新增集數，在 `home.json` 設定分類，不必改元件程式。

## 背景

### 設計稿

Figma `001` → 兩個 1163×756 的 frame：

| 狀態 | Node | 畫面 |
|---|---|---|
| 預設 | `25:560` | 全版背景照片＋`rgba(0,0,0,.48)` 遮罩；標題 `도겸X승관 1st Mini Album '소야곡'`（36px，left 57 / top 145）；4 個分類（36px，每列 68px，1px 白線寬 533，右側 ▲） |
| 展開 | `25:597` | Ordinary Notes 展開：標題列多出 `#1`（24px，x 318），箭頭轉成 ▼；下方 `Ordinary Notes #2`～`#7`（20px，每列 45px，集數在 x 231）；右側縮圖 477×265（left 632 / top 309，與標題列底線同高） |

兩個 frame 底部都有 `Dokyeom Archive`／`1997.02.18`（與 Hero 相同位置）。頂部 Header 由既有 `CommonHeader` 負責。

### 素材

| 檔案 | 來源 | 說明 |
|---|---|---|
| `public/assets/serenade/bg.jpg` | `cf9ba.png` | 背景照片，實際是 JPEG 3136×1704、319KB |
| `public/assets/serenade/divider.svg` | Vector 19 | 534×1 白線 |
| `public/assets/serenade/arrow.svg` | Polygon 2 | ▲；展開時旋轉 180° 成 ▼（設計稿兩個狀態是同一個 SVG） |

- 設計稿的 darken 遮罩 `Rectangle 1` 匯出是空的 SVG，不使用。
- 設計稿 #1 的自製封面（`2521a.png`）不使用，縮圖改用 YouTube（見設計決策 4）。

### 資料現況

`app/data/data.js` 的 `serenade`（位置陣列 `[日期, 分組, 標題, 說明, 連結, 縮圖]`）：

- `專輯紀錄 · ORDINARY NOTES`：#1～#6、#Bonus Book，共 7 集（YouTube）。
- `幕後紀錄 · INSIDE SEVENTEEN`：ON STAGE BEHIND #1～#4（Weverse 連結、YouTube 縮圖）。
- Music Videos、Villains BBOODO 沒有資料。

## 設計決策（2026-11-29 已確認）

1. **展開方式**：點分類名稱展開／收合，一次只開一個；預設全部收合。展開的分類照常把下方分類往下推。
2. **標題列的 `#1`**：照設計稿，第一集併在展開的標題列（24px），下方清單從第二集開始。
3. **沒有資料的分類**（Music Videos、Villains BBOODO）：照樣列出，箭頭變淡、不能展開；之後在 `data.js` 補資料、在 `home.json` 填 `source` 就能展開。
4. **縮圖**：沿用 `data.js` 的 YouTube 縮圖，`hqdefault.jpg`（4:3 有黑邊）換成 16:9 的 `hq720.jpg`（11 支影片都確認存在）。
5. **集數顯示**：`分類名稱 + #集數`，集數從標題的 `#` 後面取（`Ordinary Notes #Bonus Book | …` → `#Bonus Book`）。
6. **右側縮圖**：桌面（md 以上）滑過或聚焦某一集時切換；展開分類時預設第一集；離開清單時維持最後一次滑過的那一集。手機不顯示縮圖，點集數直接開影片。
7. **點集數**：新分頁開啟 `連結`（`target="_blank" rel="noopener noreferrer"`）。
8. **標題列的互動**：分類名稱與箭頭是同一個 `<button aria-expanded>`（用 `after:inset-0` 撐滿整列），標題列的 `#1` 是連結、疊在按鈕上方，避免 button 裡面再放連結。

9. **（實作時新增）背景固定一個視窗高**：背景與遮罩放在 `sticky top-0 h-svh` 層，展開分類讓 section 變高時背景不會放大位移。section 用 `overflow-clip`，不用 `overflow-hidden`（hidden 會讓 section 變成捲動容器，sticky 失效）。
10. **（實作時新增）分類列高固定整數**：手機 56px、md 以上 68px。用行高撐出來會是 68.4px，1px 底線落在小數像素上會粗細不一。
11. **（實作時新增）標題 `break-keep`**：手機寬度時以詞為單位換行，避免把 `'소야곡'` 從中間切開。

## 實作步驟

1. **內容設定**：`app/assets/data/home.json` 新增 `serenade`：標題、背景圖、分類清單 `{ title, source }`（`source` 對應 `data.js` 的分組；沒有資料的分類不填）。
2. **純函式**：`app/utils/serenade.js`
   - `episodeNumber(title)`：取 `#` 後到 `|` 前的文字。
   - `wideThumb(url)`：`hqdefault.jpg` → `hq720.jpg`。
   - `serenadeCategories(categories, rows)`：依 `source` 分組並轉成 `{ title, episodes: [{ number, url, thumb, title }] }`，不改動原陣列。
3. **元件**：`app/components/Common/SerenadeSection.vue`（`<CommonSerenadeSection>`）。
   - 版面：桌面左右兩欄 `533 : 477`、間距 42（以 1163 為基準，左右內距 4.9% 與 Hero、Header 對齊）；手機單欄、左右 24px。
   - 字級用 `clamp()` 依 1163 換算：36 → `clamp(24px,3.1vw,36px)`、24 → `clamp(18px,2.06vw,24px)`、20 → `clamp(16px,1.72vw,20px)`。
   - 展開動畫用 `grid-template-rows: 0fr → 1fr`，`motion-reduce` 時不做轉場。
   - 縮圖放在展開分類的面板右欄，上緣對齊標題列底線；切換時淡入淡出。
   - 底部列 `Dokyeom Archive`／`1997.02.18` 沿用 `home.json` 的 `hero.archive`、`hero.birthday`。
4. **頁面**：`pages/index.vue` 在 Hero 之後加入 `<CommonSerenadeSection />`，`id="serenade"`。

## 驗證

- 用 `npx nuxt dev --port 3001`（3000 保留給使用者）。
- `playwright`（桌面 1280）：預設狀態與 `25:560` 比對；展開 Ordinary Notes 並滑到第一集與 `25:597` 比對；滑到其他集數確認縮圖切換；展開 ON STAGE Behind 確認縮圖不壓到底部列。
- `playwright-tablet`（834）、`playwright-mobile`（375）：沒有水平捲軸、文字不重疊，手機不顯示縮圖。
- 鍵盤：Tab 到分類按鈕 Enter 展開、Tab 到集數時縮圖切換。
- console 沒有錯誤；沒有 Figma 暫時網址。
- `npm run generate` 成功。

## 待確認

1. 設計稿 `25:560`／`25:597` 底部有兩個 `opacity 22%` 的 `大聲 D-LITE` 文字（top 817，在 frame 外），是否為刪除殘留？本次不實作。
