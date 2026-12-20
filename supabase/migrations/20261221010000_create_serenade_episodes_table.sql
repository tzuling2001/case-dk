-- 首頁 DxS《소야곡》手風琴集數資料（對應前台 SerenadeAccordion 靜態資料結構）
CREATE TABLE serenade_episodes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  source TEXT NOT NULL,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT,
  thumb TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX serenade_episodes_source_idx ON serenade_episodes (source);
CREATE INDEX serenade_episodes_date_idx ON serenade_episodes (date DESC);
CREATE INDEX serenade_episodes_sort_order_idx ON serenade_episodes (sort_order ASC);

ALTER TABLE serenade_episodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view serenade_episodes" ON serenade_episodes
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert serenade_episodes" ON serenade_episodes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update serenade_episodes" ON serenade_episodes
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete serenade_episodes" ON serenade_episodes
  FOR DELETE USING (true);
