-- 補回 covers 的 url／thumb：初始 seed 只寫入 video_id，CMS 編輯表單跟前台顯示因此不一致
UPDATE covers
SET
  url = COALESCE(url, 'https://www.youtube.com/watch?v=' || video_id),
  thumb = COALESCE(thumb, 'https://i.ytimg.com/vi/' || video_id || '/hqdefault.jpg')
WHERE video_id IS NOT NULL;
