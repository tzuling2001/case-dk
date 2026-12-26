-- 首頁背景影片（MP4／WebM）與封面圖上傳用的 storage bucket，由後台 /cms/videos 管理
-- 寫入權限維持與其他 bucket 一致的開放狀態，登入重做後統一收緊

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'videos',
  'videos',
  true,
  52428800,
  ARRAY['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can read videos bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can insert videos bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update videos bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete videos bucket" ON storage.objects;

CREATE POLICY "Anyone can read videos bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'videos');

CREATE POLICY "Anyone can insert videos bucket" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'videos');

CREATE POLICY "Anyone can update videos bucket" ON storage.objects
  FOR UPDATE USING (bucket_id = 'videos');

CREATE POLICY "Anyone can delete videos bucket" ON storage.objects
  FOR DELETE USING (bucket_id = 'videos');
