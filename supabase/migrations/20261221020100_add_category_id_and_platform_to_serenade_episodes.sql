-- serenade_episodes 改用 category_id 外鍵關聯分類（取代用 source 文字比對，打錯字會整組靜默消失）
-- 另外加 platform，後台editing時明確選 YouTube 或 Spotify，不要讓前台用網址猜
ALTER TABLE serenade_episodes
  ADD COLUMN category_id UUID REFERENCES serenade_categories(id) ON DELETE SET NULL,
  ADD COLUMN platform TEXT NOT NULL DEFAULT 'youtube' CHECK (platform IN ('youtube', 'spotify'));

CREATE INDEX serenade_episodes_category_id_idx ON serenade_episodes (category_id);
