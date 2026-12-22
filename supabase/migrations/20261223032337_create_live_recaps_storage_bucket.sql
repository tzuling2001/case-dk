-- 直播回顧封面圖上傳用的 storage bucket，維持與 covers／milestones 資料表一致的開放寫入權限

INSERT INTO storage.buckets (id, name, public)
VALUES ('live-recaps', 'live-recaps', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can read live-recaps bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can insert live-recaps bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update live-recaps bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete live-recaps bucket" ON storage.objects;

CREATE POLICY "Anyone can read live-recaps bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'live-recaps');

CREATE POLICY "Anyone can insert live-recaps bucket" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'live-recaps');

CREATE POLICY "Anyone can update live-recaps bucket" ON storage.objects
  FOR UPDATE USING (bucket_id = 'live-recaps');

CREATE POLICY "Anyone can delete live-recaps bucket" ON storage.objects
  FOR DELETE USING (bucket_id = 'live-recaps');
