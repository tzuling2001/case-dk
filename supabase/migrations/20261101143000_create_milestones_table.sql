-- 時間軸里程碑（對應前台 CommonTimeLine 靜態資料結構）
CREATE TABLE milestones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date TEXT NOT NULL,
  category TEXT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  url TEXT,
  cover_img TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX milestones_date_idx ON milestones (date DESC);
CREATE INDEX milestones_sort_order_idx ON milestones (sort_order ASC);

ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view milestones" ON milestones
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert milestones" ON milestones
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update milestones" ON milestones
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete milestones" ON milestones
  FOR DELETE USING (true);
