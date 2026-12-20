-- 소야곡集數封面圖上傳用的 storage bucket，維持與 milestones 資料表一致的開放寫入權限

INSERT INTO storage.buckets (id, name, public)
VALUES ('serenade', 'serenade', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can read serenade bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can insert serenade bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update serenade bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete serenade bucket" ON storage.objects;

CREATE POLICY "Anyone can read serenade bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'serenade');

CREATE POLICY "Anyone can insert serenade bucket" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'serenade');

CREATE POLICY "Anyone can update serenade bucket" ON storage.objects
  FOR UPDATE USING (bucket_id = 'serenade');

CREATE POLICY "Anyone can delete serenade bucket" ON storage.objects
  FOR DELETE USING (bucket_id = 'serenade');
