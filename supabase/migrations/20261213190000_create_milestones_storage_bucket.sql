-- 里程碑封面圖上傳用的 storage bucket，維持與 milestones 資料表一致的開放寫入權限

INSERT INTO storage.buckets (id, name, public)
VALUES ('milestones', 'milestones', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can read milestones bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can insert milestones bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update milestones bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete milestones bucket" ON storage.objects;

CREATE POLICY "Anyone can read milestones bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'milestones');

CREATE POLICY "Anyone can insert milestones bucket" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'milestones');

CREATE POLICY "Anyone can update milestones bucket" ON storage.objects
  FOR UPDATE USING (bucket_id = 'milestones');

CREATE POLICY "Anyone can delete milestones bucket" ON storage.objects
  FOR DELETE USING (bucket_id = 'milestones');
