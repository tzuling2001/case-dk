-- 翻唱封面圖上傳用的 storage bucket，維持與 milestones／serenade 資料表一致的開放寫入權限

INSERT INTO storage.buckets (id, name, public)
VALUES ('covers', 'covers', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can read covers bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can insert covers bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update covers bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete covers bucket" ON storage.objects;

CREATE POLICY "Anyone can read covers bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'covers');

CREATE POLICY "Anyone can insert covers bucket" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'covers');

CREATE POLICY "Anyone can update covers bucket" ON storage.objects
  FOR UPDATE USING (bucket_id = 'covers');

CREATE POLICY "Anyone can delete covers bucket" ON storage.objects
  FOR DELETE USING (bucket_id = 'covers');
