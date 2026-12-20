-- 直播回顧（weverse／v live）資料，架構比照 covers 但欄位對應 CSV 來源
CREATE TABLE live_recaps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  date TEXT NOT NULL,
  tag TEXT DEFAULT '',
  members TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX live_recaps_date_idx ON live_recaps (date DESC);

ALTER TABLE live_recaps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view live_recaps" ON live_recaps
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert live_recaps" ON live_recaps
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update live_recaps" ON live_recaps
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete live_recaps" ON live_recaps
  FOR DELETE USING (true);
