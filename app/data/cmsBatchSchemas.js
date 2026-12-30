// CMS 各資料實體的「批次匯入」欄位規格，單一真實來源。
// 新增一個 CMS 資料實體時，照既有慣例建四件套（見 CLAUDE.md）之餘，
// 也在這裡補一筆，批次匯入彈窗跟 md 規格文件就會自動長出來，不用另外維護。
//
// 每個 entry 的 fields 只列「可以被批次匯入」的欄位：
// 不含 id / created_at / updated_at，也不含純後台內部用的欄位。

export const cmsBatchSchemas = {
  covers: {
    title: '翻唱',
    table: 'covers',
    note: '前台 /covers、首頁 Memories 區塊的翻唱影片資料。',
    fields: [
      { key: 'date', label: '日期', type: 'string', required: true, note: '格式 YYYY-MM-DD', example: '2025-12-14' },
      { key: 'title', label: '名稱', type: 'string', required: true, note: '翻唱曲目標題', example: 'Die With A Smile' },
      { key: 'original', label: 'Tag', type: 'string', required: false, note: '原唱歌手／團體，純文字備註欄', example: 'Lady Gaga & Bruno Mars · with Seungkwan' },
      { key: 'url', label: '影片連結', type: 'string', required: false, note: 'YouTube 影片網址', example: 'https://www.youtube.com/watch?v=04GSqsX0S50' },
      { key: 'thumb', label: '封面圖', type: 'string', required: false, note: '圖片網址；批次匯入時沒有圖檔就留空字串，之後再到 CMS 手動上傳', example: '' },
    ],
  },
  dk_time: {
    title: 'DK TIME',
    table: 'dk_time',
    note: '前台 /dk-time 區塊的影片資料。',
    fields: [
      { key: 'date', label: '日期', type: 'string', required: true, note: '格式 YYYY-MM-DD', example: '2025-12-14' },
      { key: 'title', label: '名稱', type: 'string', required: true, note: '影片標題', example: 'Die With A Smile' },
      { key: 'original', label: 'Tag', type: 'string', required: false, note: '純文字備註欄', example: 'Lady Gaga & Bruno Mars · with Seungkwan' },
      { key: 'url', label: '影片連結', type: 'string', required: false, note: 'YouTube 影片網址', example: 'https://www.youtube.com/watch?v=04GSqsX0S50' },
      { key: 'thumb', label: '封面圖', type: 'string', required: false, note: '圖片網址；批次匯入時沒有圖檔就留空字串，之後再到 CMS 手動上傳', example: '' },
    ],
  },
  inside_seventeen: {
    title: 'INSIDE SEVENTEEN',
    table: 'inside_seventeen',
    note: '前台 /inside-seventeen 區塊的影片資料。',
    fields: [
      { key: 'date', label: '日期', type: 'string', required: true, note: '格式 YYYY-MM-DD', example: '2025-12-14' },
      { key: 'title', label: '名稱', type: 'string', required: true, note: '影片標題', example: 'Die With A Smile' },
      { key: 'original', label: 'Tag', type: 'string', required: false, note: '純文字備註欄', example: 'Lady Gaga & Bruno Mars · with Seungkwan' },
      { key: 'url', label: '影片連結', type: 'string', required: false, note: 'YouTube 影片網址', example: 'https://www.youtube.com/watch?v=04GSqsX0S50' },
      { key: 'thumb', label: '封面圖', type: 'string', required: false, note: '圖片網址；批次匯入時沒有圖檔就留空字串，之後再到 CMS 手動上傳', example: '' },
    ],
  },
  live_recaps: {
    title: '直播回顧',
    table: 'live_recaps',
    note: 'Weverse／V LIVE 直播回顧資料，前台 /live-recap。',
    fields: [
      { key: 'date', label: '日期', type: 'string', required: false, note: '格式 YYYY-MM-DD；少數官方資料缺日期時可留空字串', example: '2026-09-07' },
      { key: 'name', label: '名稱', type: 'string', required: true, note: '直播標題', example: '건강히 잘 다녀오겠습니다🫡' },
      { key: 'tag', label: 'Tag', type: 'string', required: false, note: '直播分類／類型，純文字備註欄', example: '個人直播' },
      { key: 'url', label: '影片連結', type: 'string', required: false, note: 'Weverse／V LIVE 直播連結', example: 'https://weverse.io/seventeen/live/0-180110161' },
      { key: 'cover_img', label: '封面圖', type: 'string', required: false, note: '圖片網址；沒有圖檔就留空字串', example: '' },
    ],
  },
  milestones: {
    title: '里程碑',
    table: 'milestones',
    note: '首頁時間軸（Milestone）資料。',
    fields: [
      { key: 'date', label: '日期', type: 'string', required: true, note: '格式 YYYY-MM-DD，或 YYYY（只知道年份時）', example: '2025-12-14' },
      { key: 'category', label: '分類', type: 'string', required: false, note: '例如回歸歌曲、戲劇、綜藝', example: '回歸歌曲' },
      { key: 'title', label: '標題', type: 'string', required: true, note: '事件標題', example: 'Adore U · 17 CARAT' },
      { key: 'description', label: '說明', type: 'string', required: false, note: '事件簡述', example: '出道單曲。' },
      { key: 'url', label: '來源連結', type: 'string', required: false, note: '新聞／影片等來源網址', example: 'https://' },
      { key: 'cover_img', label: '封面圖', type: 'string', required: false, note: '圖片網址；沒有圖檔就留空字串', example: '' },
      { key: 'sort_order', label: '排序', type: 'number', required: false, note: '同日期時的顯示順序，數字越小越前，預設 0', example: '0' },
    ],
  },
  serenade_episodes: {
    title: '小夜曲集數',
    table: 'serenade_episodes',
    note: '首頁 DxS《소야곡》手風琴集數資料；category_id 要對應 serenade_categories 既有分類，批次匯入前要先去「小夜曲 › 分類設定」確認分類 id 或分類標題。',
    fields: [
      { key: 'date', label: '日期', type: 'string', required: true, note: '格式 YYYY-MM-DD', example: '2026-01-12' },
      {
        key: 'category_title',
        label: '分類',
        type: 'string',
        required: true,
        note: '填分類「標題」文字即可（不是 id），匯入時會用標題比對既有 serenade_categories 自動找出 category_id；找不到比對的分類時那一列不會被匯入',
        example: 'DxS Serenade',
        insertKey: 'category_id',
        lookup: { table: 'serenade_categories', match: 'title', value: 'id' },
      },
      { key: 'title', label: '標題', type: 'string', required: true, note: '含 `#集數` 與 `|` 後綴，前台會自動解析集數', example: 'Ordinary Notes #1 | 도겸X승관 (SEVENTEEN)' },
      { key: 'platform', label: '播放平台', type: 'string', required: true, note: '只能是 youtube 或 spotify', example: 'youtube' },
      { key: 'url', label: '影片／音樂連結', type: 'string', required: false, note: 'YouTube 或 Spotify 連結', example: 'https://www.youtube.com/watch?v=...' },
      { key: 'thumb', label: '封面圖', type: 'string', required: false, note: '圖片網址；沒有圖檔就留空字串', example: '' },
      { key: 'sort_order', label: '排序', type: 'number', required: false, note: '同分類內的顯示順序，數字越小越前，預設 0', example: '0' },
    ],
  },
}

export function listCmsBatchSchemas() {
  return Object.entries(cmsBatchSchemas).map(([key, schema]) => ({ key, ...schema }))
}
