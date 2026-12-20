-- 回填前端目前寫死的소야곡資料（home.json 的 categories、data.js 的 serenade 列），
-- 讓後台 CMS 一開始就有跟前台一致的內容可以編輯

-- 分類設定（沿用 app/assets/data/home.json 的 serenade.categories）
INSERT INTO site_settings (key, value)
VALUES (
  'serenade_categories',
  $json$[
    { "title": "Ordinary Notes", "source": "專輯紀錄 · ORDINARY NOTES" },
    { "title": "Music Videos" },
    { "title": "ON STAGE Behind", "source": "幕後紀錄 · INSIDE SEVENTEEN" },
    { "title": "Villains BBOODO" }
  ]$json$::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- 集數資料（沿用 app/data/data.js 的 serenade 陣列）
INSERT INTO serenade_episodes (source, date, title, url, thumb, sort_order) VALUES
('專輯紀錄 · ORDINARY NOTES', '2026-01-12', 'Ordinary Notes #1 | 도겸X승관 (SEVENTEEN)', 'https://www.youtube.com/watch?v=TBXuklxvOjA', 'https://i.ytimg.com/vi/TBXuklxvOjA/hqdefault.jpg', 0),
('專輯紀錄 · ORDINARY NOTES', '2026-01-15', 'Ordinary Notes #2 | 도겸X승관 (SEVENTEEN)', 'https://www.youtube.com/watch?v=PiLh0Kp4guU', 'https://i.ytimg.com/vi/PiLh0Kp4guU/hqdefault.jpg', 1),
('專輯紀錄 · ORDINARY NOTES', '2026-01-20', 'Ordinary Notes #3 | 도겸X승관 (SEVENTEEN)', 'https://www.youtube.com/watch?v=yOX-AtOPJZo', 'https://i.ytimg.com/vi/yOX-AtOPJZo/hqdefault.jpg', 2),
('專輯紀錄 · ORDINARY NOTES', '2026-01-22', 'Ordinary Notes #4 | 도겸X승관 (SEVENTEEN)', 'https://www.youtube.com/watch?v=H8zZMyHDO6Q', 'https://i.ytimg.com/vi/H8zZMyHDO6Q/hqdefault.jpg', 3),
('專輯紀錄 · ORDINARY NOTES', '2026-01-26', 'Ordinary Notes #5 | 도겸X승관 (SEVENTEEN)', 'https://www.youtube.com/watch?v=Fahb5xO4N_g', 'https://i.ytimg.com/vi/Fahb5xO4N_g/hqdefault.jpg', 4),
('專輯紀錄 · ORDINARY NOTES', '2026-01-30', 'Ordinary Notes #6 | 도겸X승관 (SEVENTEEN)', 'https://www.youtube.com/watch?v=E4GnB4kBQNk', 'https://i.ytimg.com/vi/E4GnB4kBQNk/hqdefault.jpg', 5),
('專輯紀錄 · ORDINARY NOTES', '2026-02-12', 'Ordinary Notes #Bonus Book | 도겸X승관 (SEVENTEEN)', 'https://www.youtube.com/watch?v=LqTJoWU-r2k', 'https://i.ytimg.com/vi/LqTJoWU-r2k/hqdefault.jpg', 6),
('幕後紀錄 · INSIDE SEVENTEEN', '2026-08-13', 'DxS [小夜曲] ON STAGE BEHIND #1', 'https://weverse.io/seventeen/media/4-238810989', 'https://i.ytimg.com/vi/nf0CR2mObfI/hqdefault.jpg', 0),
('幕後紀錄 · INSIDE SEVENTEEN', '2026-08-20', 'DxS [小夜曲] ON STAGE BEHIND #2', 'https://weverse.io/seventeen/media/4-239490224', 'https://i.ytimg.com/vi/GXxLsg9Zg6g/hqdefault.jpg', 1),
('幕後紀錄 · INSIDE SEVENTEEN', '2026-08-30', 'DxS [小夜曲] ON STAGE BEHIND #3', 'https://weverse.io/seventeen/media/4-240343724', 'https://i.ytimg.com/vi/w12yT29TdkI/hqdefault.jpg', 2),
('幕後紀錄 · INSIDE SEVENTEEN', '2026-09-05', 'DxS [小夜曲] ON STAGE BEHIND #4', 'https://weverse.io/seventeen/media/0-180000871', 'https://i.ytimg.com/vi/BrxlaG0oB8M/hqdefault.jpg', 3);
