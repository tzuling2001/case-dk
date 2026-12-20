-- 소야곡手風琴的分類改成真正的表，用固定 id 關聯，不再靠標題文字互相比對
CREATE TABLE serenade_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX serenade_categories_sort_order_idx ON serenade_categories (sort_order ASC);

ALTER TABLE serenade_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view serenade_categories" ON serenade_categories
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert serenade_categories" ON serenade_categories
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update serenade_categories" ON serenade_categories
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete serenade_categories" ON serenade_categories
  FOR DELETE USING (true);
