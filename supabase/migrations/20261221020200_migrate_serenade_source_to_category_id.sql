-- 把分類設定從 site_settings.serenade_categories（JSON 陣列）搬成 serenade_categories 表的實際資料列，
-- 並把 serenade_episodes 既有的 source 文字比對結果換成 category_id 外鍵

WITH new_categories AS (
  INSERT INTO serenade_categories (title, sort_order) VALUES
    ('Ordinary Notes', 0),
    ('Music Videos', 1),
    ('ON STAGE Behind', 2),
    ('Villains BBOODO', 3)
  RETURNING id, title
)
UPDATE serenade_episodes e
SET category_id = nc.id
FROM new_categories nc
WHERE (nc.title = 'Ordinary Notes' AND e.source = '專輯紀錄 · ORDINARY NOTES')
   OR (nc.title = 'ON STAGE Behind' AND e.source = '幕後紀錄 · INSIDE SEVENTEEN');

-- 依現有 url 網域回填 platform（之後新增的集數改由後台表單直接指定，不再用網址猜）
UPDATE serenade_episodes
SET platform = 'spotify'
WHERE url ILIKE '%open.spotify.com%';

-- source 文字只是用來對照、跟 title 一樣不具關聯意義，關聯已經換成 category_id，欄位可以拿掉
ALTER TABLE serenade_episodes DROP COLUMN source;

-- 分類設定已經搬進 serenade_categories 表，site_settings 裡的舊 JSON 設定不再需要
DELETE FROM site_settings WHERE key = 'serenade_categories';
